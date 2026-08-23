import RecruitmentProcess from "@/models/RecruitmentProcess";
import { isValidObjectId } from "@/lib/apiAuth";

export interface AddStudentsToRoundInput {
    processId: string;
    roundId: string;
    studentIds: string[];
}

export type AddStudentsToRoundResult =
    | {
        success: true;
        addedCount: number;
        status?: never;
        message?: never;
    }
    | {
        success: false;
        status: number;
        message: string;
    };

export async function addStudentsToRound(
    input: AddStudentsToRoundInput,
): Promise<AddStudentsToRoundResult> {
    const { processId, roundId, studentIds } = input;

    if (!processId || !isValidObjectId(processId)) {
        return {
            success: false,
            status: 400,
            message: "Invalid Process ID",
        };
    }

    if (!roundId || !isValidObjectId(roundId)) {
        return {
            success: false,
            status: 400,
            message: "Invalid Round ID",
        };
    }

    if (!Array.isArray(studentIds) || studentIds.length === 0) {
        return {
            success: false,
            status: 400,
            message: "Valid student IDs required",
        };
    }

    for (const sid of studentIds) {
        if (!isValidObjectId(sid)) {
            return {
                success: false,
                status: 400,
                message: `Invalid student ID: ${sid}`,
            };
        }
    }

    const process = await RecruitmentProcess.findById(processId);
    if (!process) {
        return {
            success: false,
            status: 404,
            message: "Recruitment process not found",
        };
    }

    const round = process.rounds.id(roundId);
    if (!round) {
        return {
            success: false,
            status: 404,
            message: "Round not found",
        };
    }

    let addedCount = 0;

    for (const studentId of studentIds) {
        const alreadyInRound = round.students.some(
            (studentRecord: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) =>
                studentRecord.student &&
                studentRecord.student.toString() === studentId,
        );

        if (!alreadyInRound) {
            round.students.push({
                student: studentId,
                status: "pending",
                notified: false,
            });
            addedCount++;
        }
    }

    if (addedCount > 0) {
        await process.save();
    }

    return {
        success: true,
        addedCount,
    };
}
