import gmFetch from "@sec-ant/gm-fetch";
import { createModule, getIfSingle } from "../common";
import { originalFetch } from "../interceptor";
import { getCourseConnectedSubjects, getRegisteredCourses, getRegisteredCoursesTerms, getSubjectApplicationTerms, type GetCourseConnectedSubjectsResponse, type GetScheduledCoursesResponse, type GetSubjectsCoursesResponse, type SchedulableSubjectsResponse } from "../api";
import { DateTime } from "luxon";

function convertSemester(semester: string): string | undefined {
	const parts = semester.split("/");
	if (parts.length != 3) {
		return undefined;
	}
	const [year, shortYear, count] = parts as [string, string, string];
	return `${year}-${year.slice(0, 2)}${shortYear}-${count}`;
}

function getElteTimetableDataUrl(semester: string, name: string): URL | undefined {
	const url = new URL("https://tanrend.elte.hu/tanrendnavigation.php");
	url.searchParams.set("m","keresnevre");
	const convertedSemester = convertSemester(semester);
	if (!convertedSemester) {
		return undefined;
	}
	url.searchParams.set("f",convertedSemester);
	url.searchParams.set("k",name);
	return url;
}

const daysOfTheWeek = Object.freeze([
	"hétfő",
	"kedd",
	"szerda",
	"csütörtök",
	"péntek",
	"szombat",
	"vasárnap",
]);
function normalizeWeekDay(day: string) {
	return day.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
}

async function getElteTimetableData(semester: string, name: string) {
	const url = getElteTimetableDataUrl(semester, name);
	if (!url) {
		return {
			courses: []
		};
	}
	const response = await gmFetch(url);
	const html = await response.text();
	const parser = new DOMParser();
	const dom = parser.parseFromString(html, "text/html");
	const table = dom.getElementById("resulttable");
	const rows = [...table?.querySelectorAll("tbody tr") ?? []];
	const courses = rows.map(row=>{
		const codesWithType = row.querySelector(`td[data-label="Tárgykód-kurzuskód (típus)"]`)?.textContent ?? "";
		const codesWithNumber = codesWithType.split(" ")[0] ?? "";
		const codeParts = codesWithNumber.split("-");
		const courseCode = codeParts.pop();
		const subjectCode = codeParts.join("-");
		const fullTime = row.querySelector(`td[data-label="Időpont"]`)?.textContent ?? "";
		const fillTimeParts = fullTime.split(" ");
		const dayOfWeekText = fillTimeParts[0] ?? "";
		const dayOfWeek = daysOfTheWeek.findIndex(e=>normalizeWeekDay(e) == normalizeWeekDay(dayOfWeekText))+1;
		const fromTo = fillTimeParts[1];
		const startTime = fromTo?.split("-")[0] ?? "";
		const endTime = fromTo?.split("-")[1] ?? "";
		const weeksIndex = fullTime.indexOf("Hetek:")+1;
		const weeks = fillTimeParts[weeksIndex] ?? "";
		const subjectName = row.querySelector(`td[data-label="Tárgynév"]`)?.textContent ?? "";
		const location = row.querySelector(`td[data-label="Helyszín"]`)?.textContent ?? "";
		const capacity = Number(row.querySelector(`td[data-label="Létszám"]`)?.textContent ?? "");
		const teacher = row.querySelector(`td[data-label="Oktató / Megjegyzés"]`)?.textContent ?? "";
		const lessonCounts = row.querySelector(`td[data-label="Óraszám előadás / gyakorlat"]`)?.textContent ?? "";
		const lessonCountParts = lessonCounts.split("/");
		const lectureCount = Number(lessonCountParts[0] ?? "");
		const practiceCount = Number(lessonCountParts[1] ?? "");

		return {
			courseCode,
			subjectCode,
			subjectName,
			lectureCount,
			practiceCount,
			location,
			capacity,
			teacher,
			dayOfWeekText,
			dayOfWeek,
			startTime,
			endTime,
			weeks
		};
	});
	return {
		courses
	};
}
type ElteTimetableData = Awaited<ReturnType<typeof getElteTimetableData>>;

type SubjectInfo = {
	id: string,
	code: string,
	title: string,
};

function dateWithTime(dateTime: DateTime, time: string): DateTime | undefined {
	const parts = time.split(":");
	const hours = Number(parts[0] ?? "");
	const minutes = Number(parts[1] ?? "");
	if (isNaN(hours) || isNaN(minutes) || !dateTime.isValid) {
		return;
	}
	return dateTime.startOf("day").set({
		hour: hours,
		minute: minutes,
	});
}

function getTimetableInfo(props: {
	timetable: ElteTimetableData,
	subjectCodes: Set<string>,
	courseCode: string,
	subjectName: string,
}) {
	const { timetable, subjectCodes, subjectName, courseCode } = props;
	const timetableInfos = timetable.courses.filter(e=>{
		return e.courseCode == courseCode && subjectCodes.has(e.subjectCode) && e.subjectName == subjectName;
	});
	if (timetableInfos.length == 0) {
		return;
	}
	const startTime = getIfSingle(timetableInfos, e=>e.startTime);
	const endTime = getIfSingle(timetableInfos, e=>e.endTime);
	const dayOfWeek = getIfSingle(timetableInfos, e=>e.dayOfWeek);
	const dayOfWeekText = getIfSingle(timetableInfos, e=>e.dayOfWeekText);
	const location = getIfSingle(timetableInfos, e=>e.location);
	const teachers = timetableInfos.map(e=>e.teacher);
	if (startTime && endTime && dayOfWeek && location && dayOfWeekText) {
		return {
			startTime,
			endTime,
			teachers,
			location,
			dayOfWeek,
			dayOfWeekText,
		};
	}
}

function linkifyTextNode(node: ChildNode) {
	if (node.nodeType !== Node.TEXT_NODE) {
		return;
	}
	const text = node.textContent ?? "";

	const urlRegex = /https?:\/\/[^\s<>"']+/g;
	const fragment = document.createDocumentFragment();

	let lastIndex = 0;

	for (const match of text.matchAll(urlRegex)) {
		const url = match[0];
		if (!url.startsWith("https://tanrend.elte.hu")) {
			continue;
		}
		const index = match.index;

		fragment.append(text.slice(lastIndex, index));

		const a = document.createElement('a');
		a.href = url;
		a.textContent = url;

		fragment.append(a);

		lastIndex = index + url.length;
	}

	fragment.append(text.slice(lastIndex));

	node.replaceWith(fragment);
}

export const elteTimetable = createModule(()=>{
	let token: string | undefined;
	const subjectInfos = new Map<string,SubjectInfo>();

	return {
		name: "ELTE Timetable",
		observeMutations: [{
			element: document.body,
			options: { childList: true, subtree: true },
			callback() {
				const dialog = document.querySelector("neptun-course-details-dialog");
				const elements = [...dialog?.querySelectorAll("dd") ?? []];
				for (const el of elements) {
					if (el.dataset["linkified"]) {
						continue;
					}
					if (el.textContent.includes("https://tanrend.elte.hu")) {
						el.dataset["linkified"] = "true";
						for (const node of el.childNodes) {
							linkifyTextNode(node);
						}
					}
				}
			}
		}],
		async onRequest({ request, controller }) {
			try {
				const authHeader = request.headers.get("Authorization");
				if (authHeader?.startsWith("Bearer ")) {
					token = authHeader.split("Bearer ")[1];
				}
				if (!token) {
					return;
				}
				const url = new URL(request.url);
				if (url.pathname == "/api/SubjectApplication/SchedulableSubjects") {
					const response = await originalFetch(request);
					const json = await response.json() as SchedulableSubjectsResponse;
					try {
						for (const subject of json.data) {
							subjectInfos.set(subject.id, {
								id: subject.id,
								code: subject.code,
								title: subject.title,
							});
						}
					} catch (err) {}

					controller.respondWith(
						new Response(JSON.stringify(json), response)
					);
				}
				if (url.pathname == "/api/SubjectApplication/GetScheduledCourses") {
					const response = await originalFetch(request);
					const json = await response.json() as GetScheduledCoursesResponse;

					if (json.data.length == 0) {
						const termId = Number(url.searchParams.get("request.termId"));
						const applicationTerms = await getSubjectApplicationTerms(token);
						const applicationTerm = applicationTerms.data.find(e=>e.value == termId);
						const registeredCourseTerms = await getRegisteredCoursesTerms(token);
						const registeredCourseTerm = applicationTerm && registeredCourseTerms.data.find(e=>e.text === applicationTerm.text);
						const termUuid = registeredCourseTerm?.value;
						const termName = registeredCourseTerm?.text;
						if (!isNaN(termId) && termUuid && termName) {
							const registeredCourses = await getRegisteredCourses(token, termUuid);
							for (const course of registeredCourses.data) {
								const courseCode = course.courseCode;
								const connectedSubjects = await getCourseConnectedSubjects(token, course.courseId);
								const subjectCodes = new Set(connectedSubjects.data.map(e=>e.subjectCode));
								const subjectName = course.subjectName;
								const url = getElteTimetableDataUrl(termName, subjectName);
								if (!url) {
									continue;
								}
								const timetable = await getElteTimetableData(termName, subjectName);
								const timetableInfo = getTimetableInfo({
									timetable,
									subjectCodes,
									subjectName,
									courseCode,
								});
								if (!timetableInfo) {
									continue;
								}

								if (isNaN(timetableInfo.dayOfWeek)) {
									continue;
								}
								const date = DateTime.now()
									.startOf("week")
									.plus({ days: timetableInfo.dayOfWeek-1 });

								json.data.push({
									subjectId: course.subjectId,
									id: course.courseId,
									type: course.courseType,
									typeIdentifier: course.courseTypeIdentifier,
									code: course.subjectCode,
									tutorName: timetableInfo.teachers.join(", "),
									title: course.subjectName,
									language: "",
									waitingStudentsCount: -1,
									maxLimit: course.maxLimit,
									registeredStudentsCount: -1,
									classInstanceInfos: [{
										dayOfWeek: timetableInfo.dayOfWeek,
										dayOfWeekText: timetableInfo.dayOfWeekText,
										startTime: timetableInfo.startTime,
										endTime: timetableInfo.endTime,
										repetition: true,
										rooms: timetableInfo.location,
									}],
									classInstanceTimeTableList: [{
										classInstanceCourseId: null,
										courseTimeTableInformationId: null,
										dayOfWeekText: timetableInfo.dayOfWeekText,
										fromTime: dateWithTime(date, timetableInfo.startTime)?.toISO() ?? "",
										toTime: dateWithTime(date, timetableInfo.endTime)?.toISO() ?? "",
										substituteDate: date.toISO(),
									}],
									scheduledSubjectId: null,
									scheduledCourseId: null,
									comparationTypeId: "",
									isSigned: false,
									isFull: false,
									willBeOnWaitingList: false,
									isOnWaitingList: course.isWaiting,
									signinRequirementText: "",
									isNotStarted: course.notStart,
									isEndorsementRequired: false,
									minLimit: -1,
									rankPoint1: null,
									rankPoint2: null,
									rankOrder: null,
									teachingMethodId: -1,
									teachingMethod: course.teachingMethod,
									room: "",
									isRankingCourse: course.isRanked,
									maxWaitingStrength: -1,
									indexLineId: course.indexlineId,
									isRegistered: false,
									termId: termUuid,
									curriculumTemplateId: "",
									curriculumTemplateLineId: "",
									note: `ELTE timetable info: ${url}`,
									description: "",
									subjectCredit: -1,
									strength: -1,
									expectedRankOrder: null,
								});
							}
						}
					}

					controller.respondWith(new Response(JSON.stringify(json), response));
				}
				if (url.pathname == "/api/SubjectApplication/GetSubjectsCourses") {
					const response = await originalFetch(request);
					const json = await response.json() as GetSubjectsCoursesResponse;
					const title = getIfSingle(json.data, e=>e.title);
					const subjectId = getIfSingle(json.data, e=>e.subjectId);
					const subject = subjectId && subjectInfos.get(subjectId);
					if (title && subject) {
						let timetable: Awaited<ReturnType<typeof getElteTimetableData>> | undefined;
						for (const course of json.data) {
							try {
								let courseCodes: Set<string> | undefined;
								if (timetable) {
									courseCodes = new Set(
										timetable.courses
											.map(e=>e.courseCode)
											.filter(e=>e!=undefined)
									);
								}
								if (courseCodes && !courseCodes.has(course.code)) {
									// Skip fetching getCourseConnectedSubjects
									// if there are no courses
									// with the given code in the timetable info
									continue;
								}
								const connectedSubjects = await getCourseConnectedSubjects(token, course.id);
								const subjectCodes = new Set(connectedSubjects.data.map(e=>e.subjectCode));
								const termName = connectedSubjects.data[0]?.termName ?? "";
								const url = getElteTimetableDataUrl(termName, course.title);
								if (!url) {
									continue;
								}
								const subjectName = course.title;
								if (!timetable) {
									timetable = await getElteTimetableData(termName, subjectName);
								}
								const courseCode = course.code;
								const timetableInfo = getTimetableInfo({
									timetable,
									subjectCodes,
									subjectName,
									courseCode,
								});
								if (!timetableInfo) {
									continue;
								}
								if (course.classInstanceInfos.length == 0) {
									course.classInstanceInfos.push({
										dayOfWeek: timetableInfo.dayOfWeek,
										dayOfWeekText: timetableInfo.dayOfWeekText,
										startTime: timetableInfo.startTime,
										endTime: timetableInfo.endTime,
										rooms: timetableInfo.location,
										repetition: true,
									});
								}
								course.note = course.note ?? "";
								if (course.note) {
									course.note += "\n";
								}
								course.note += `ELTE timetable info: ${url}`;
							} catch (err) {
								console.error("Error while editing timetable data", err);
							}
						}
					}
					controller.respondWith(
						new Response(JSON.stringify(json), response)
					);
				}
			} catch (err) {
				console.error("Error in elteTimetable request interceptor", err);
			}
		}
	}
});
