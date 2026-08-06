import gmFetch from "@sec-ant/gm-fetch";
import { createModule, getIfSingle } from "../common";
import { originalFetch } from "../interceptor";
import type { GetCourseConnectedSubjectsResponse, GetSubjectsCoursesResponse, SchedulableSubjectsResponse } from "../api";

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
			startTime,
			endTime,
			weeks
		};
	});
	return {
		courses
	};
}

async function getCourseConnectedSubjects(token: string, courseId: string) {
	const url = new URL("/api/SubjectCourse/GetCourseConnectedSubjects", window.location.origin);
	url.searchParams.set("request.courseId", courseId);
	url.searchParams.set("sortAndPage.firstRow", "0");
	url.searchParams.set("sortAndPage.lastRow", "100");
	url.searchParams.set("sortAndPage.subjectName", "asc");

	const response = await originalFetch(url, {
		headers: {
			"Authorization": `Bearer ${token}`
		}
	});
	const json = await response.json() as GetCourseConnectedSubjectsResponse;
	return json;
}

type SubjectInfo = {
	id: string,
	code: string,
	title: string,
};

export const elteTimetable = createModule(()=>{
	let token: string | undefined;
	const subjectInfos = new Map<string,SubjectInfo>();

	return {
		name: "ELTE Timetable",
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
								if (timetable?.courses.filter(e=>e.subjectCode === subject.code).length === 0) {
									// Skip fetching getCourseConnectedSubjects
									// if there are no courses
									// with the given name in the timetable info
									continue;
								}
								let courseCodes: Set<string> | undefined;
								if (timetable) {
									courseCodes = new Set(
										timetable.courses
											.filter(e=>e.subjectCode === subject.code)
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
								const result = await getCourseConnectedSubjects(token, course.id);
								const subjectCodes = new Set(result.data.map(e=>e.subjectCode));
								const termName = result.data[0]?.termName ?? "";
								const url = getElteTimetableDataUrl(termName, course.title);
								if (!url) {
									continue;
								}
								if (!timetable) {
									timetable = await getElteTimetableData(termName, course.title);
								}
								const timetableInfos = timetable.courses.filter(e=>{
									return e.courseCode == course.code && subjectCodes.has(e.subjectCode);
								});
								if (timetableInfos.length != 1) {
									continue;
								}
								const timetableInfo = timetableInfos[0];
								if (!timetableInfo) {
									continue;
								}
								if (course.classInstanceInfos.length == 0) {
									course.classInstanceInfos.push({
										dayOfWeek: -1,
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
