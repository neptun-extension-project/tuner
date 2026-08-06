import { originalFetch } from "./interceptor";

export type CommonListResponse<T> = {
	data: T[],
	notification: never[]
};

export type UiDisplayState = {
	type: number,
	reasons: string[]
};

export type ClassInstanceInfo = {
	startTime: string,
	endTime: string,
	dayOfWeek: number,
	dayOfWeekText: string,
	rooms: string,
	repetition: boolean,
};

export type ClassInstanceTimeTableListItem = {
	substituteDate: string,
	fromTime: string,
	toTime: string,
	dayOfWeekText: string,
	classInstanceCourseId: number | null,
	courseTimeTableInformationId: number | null,
};

export type CourseInfo = {
	subjectId: string,
	id: string,
	type: string,
	typeIdentifier: string,
	code: string,
	tutorName: string,
	title: string,
	note: string | null
	description: string | null,
	language: string,
	waitingStudentsCount: number,
	maxLimit: number,
	registeredStudentsCount: number,
	classInstanceInfos: ClassInstanceInfo[],
	classInstanceTimeTableList: ClassInstanceTimeTableListItem[],
	scheduledSubjectId: null,
	scheduledCourseId: null,
	comparationTypeId: string,
	isSigned: boolean,
	isOnline: boolean,
	isFull: boolean,
	willBeOnWaitingList: boolean,
	isOnWaitingList: boolean,
	signinRequirementText: string | null,
	isNotStarted: boolean,
	isEndorsementRequired: boolean,
	minLimit: number,
	rankPoint1: null,
	rankPoint2: null,
	rankOrder: null,
	expectedRankOrder: null,
	expectedRankingPoint: null,
	teachingMethodId: number,
	teachingMethod: string,
	room: string,
	isRankingCourse: boolean,
	maxWaitingStrength: number
};

export type GetSubjectsCoursesResponse = CommonListResponse<CourseInfo>;

export type CourseConnectedSubject = {
	subjectId: string,
	subjectName: string,
	subjectCode: string,
	strength: number,
	maximumLimit: null,
	requirementTypeId: string,
	requirementTypeText: string,
	interiorOrganizationDescription: string,
	administrativeOrganizationDescription: string,
	termId: string,
	termName: string,
};

export type GetCourseConnectedSubjectsResponse = CommonListResponse<CourseConnectedSubject>;

export type SchedulableSubject = {
	curriculumTemplateName: string,
	id: string,
	title: string,
	code: string,
	credit: number,
	isWaiting: boolean,
	isCompleted: boolean,
	isRegistered: boolean,
	indexlineId: null,
	requirementType: string,
	isSubjectTematicsDownloadEnabled: boolean,
	isInProgress: boolean,
	scheduledSubjectId: null,
	note: null,
	termId: string,
	curriculumTemplateLineId: string,
	curriculumTemplateId: string,
	subjectGroup: string,
	type: string,
	semester: number,
	maxSemester: null,
	minSemester: null,
	scheduledCourseIds: never[],
	isRetakeableCompletedSubject: boolean,
	uiDisplayState: UiDisplayState
};

export type SchedulableSubjectsResponse = CommonListResponse<SchedulableSubject>;

export type ScheduledCourse = {
	subjectId: string,
	id: string,
	type: string,
	typeIdentifier: string,
	code: string,
	tutorName: string,
	title: string,
	language: string,
	waitingStudentsCount: number,
	maxLimit: number,
	registeredStudentsCount: number,
	classInstanceInfos: ClassInstanceInfo[],
	classInstanceTimeTableList: ClassInstanceTimeTableListItem[],
	scheduledSubjectId: null,
	scheduledCourseId: null,
	comparationTypeId: string,
	isSigned: boolean,
	isFull: boolean,
	willBeOnWaitingList: boolean,
	isOnWaitingList: boolean,
	signinRequirementText: string,
	isNotStarted: boolean,
	isEndorsementRequired: boolean,
	minLimit: number,
	rankPoint1: null,
	rankPoint2: null,
	rankOrder: null,
	teachingMethodId: number,
	teachingMethod: string,
	room: string,
	isRankingCourse: boolean,
	maxWaitingStrength: number,
	indexLineId: string,
	isRegistered: boolean,
	termId: string,
	curriculumTemplateId: string,
	curriculumTemplateLineId: string,
	note: string,
	description: string,
	subjectCredit: number,
	strength: number,
	expectedRankOrder: null,
};

export type GetScheduledCoursesResponse = CommonListResponse<ScheduledCourse>;

export type ScheduledSubjectsWithScheduledCourse = {
	curriculumTemplateName: string,
	id: string,
	title: string,
	code: string,
	credit: number,
	isWaiting: boolean,
	isCompleted: boolean,
	isRegistered: boolean,
	indexlineId: string,
	requirementType: string,
	isSubjectTematicsDownloadEnabled: boolean,
	isInProgress: boolean,
	scheduledSubjectId: null,
	note: string,
	termId: string,
	curriculumTemplateLineId: string,
	curriculumTemplateId: string,
	subjectGroup: string,
	type: string,
	semester: number,
	maxSemester: null,
	minSemester: null,
	scheduledCourseIds: never[],
	isRetakeableCompletedSubject: boolean,
	uiDisplayState: UiDisplayState
};

export type ScheduledSubjectsWithScheduledCoursesResponse = CommonListResponse<ScheduledSubjectsWithScheduledCourse>;

export type SubjectApplicationTerm = {
	creditSum: number,
	isActualTerm: boolean,
	text: string,
	value: number,
};

export type SubjectApplicationTermsResponse = CommonListResponse<SubjectApplicationTerm>;

export type RegisteredCoursesTerm = {
	value: string,
	text: string,
};
export type RegisteredCoursesGetTermsReponse = CommonListResponse<RegisteredCoursesTerm>;

export type RegisteredCourse = {
	subjectId: string,
	subjectName: string,
	subjectCode: string,
	courseId: string,
	courseCode: string,
	courseType: string,
	courseTypeIdentifier: string,
	classesPerTimeUnit: number,
	timeTableInformation: string,
	courseTutor: string,
	rankingOrder: null,
	maxLimit: number,
	faculty: string,
	requiresApproval: boolean,
	notStart: boolean,
	isWaiting: boolean,
	score: null,
	teachingMethod: string,
	indexlineId: string,
	isRanked: boolean,
	uiDisplayState: UiDisplayState
};
export type GetRegisteredCoursesResponse = CommonListResponse<RegisteredCourse>;

export async function getCourseConnectedSubjects(token: string, courseId: string) {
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

export async function getScheduledSubjectsWithScheduledCourses(token: string, termId: number) {
	const url = new URL("/api/SubjectApplication/ScheduledSubjectsWithScheduledCourses", window.location.origin);
	url.searchParams.set("request.termId", String(termId));
	url.searchParams.set("request.withRegisteredSubjects", "true");
	url.searchParams.set("sortAndPage.title", "asc");

	const response = await originalFetch(url, {
		headers: {
			"Authorization": `Bearer ${token}`
		}
	});
	const json = await response.json() as ScheduledSubjectsWithScheduledCoursesResponse;
	return json;
}

export async function getSubjectApplicationTerms(token: string) {
	const url = new URL("/api/SubjectApplication/Terms", window.location.origin);

	const response = await originalFetch(url, {
		headers: {
			"Authorization": `Bearer ${token}`
		}
	});
	const json = await response.json() as SubjectApplicationTermsResponse;
	return json;
}

export async function getRegisteredCoursesTerms(token: string) {
	const url = new URL("/api/RegisteredCourses/GetTerms", window.location.origin);

	const response = await originalFetch(url, {
		headers: {
			"Authorization": `Bearer ${token}`
		}
	});
	const json = await response.json() as RegisteredCoursesGetTermsReponse;
	return json;
}

export async function getRegisteredCourses(token: string, termId: string) {
	const url = new URL("/api/RegisteredCourses/GetRegisteredCourses", window.location.origin);
	url.searchParams.set("request.termId", termId);
	url.searchParams.set("sortAndPage.subjectName", "asc");

	const response = await originalFetch(url, {
		headers: {
			"Authorization": `Bearer ${token}`
		}
	});
	const json = await response.json() as GetRegisteredCoursesResponse;
	return json;
}
