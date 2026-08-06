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
	classInstanceCourseId: null,
	courseTimeTableInformationId: null,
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

export type GetSubjectsCoursesResponse = {
	data: CourseInfo[],
	notification: never[]
};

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

export type GetCourseConnectedSubjectsResponse = {
	data: CourseConnectedSubject[],
	notification: never[]
};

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
	uiDisplayState: {
		type: number,
		reasons: never[]
	}
};

export type SchedulableSubjectsResponse = {
	data: SchedulableSubject[],
	notification: never[]
};
