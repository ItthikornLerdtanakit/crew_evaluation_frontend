export interface CustomJwtPayload {
    exp: number;
    iat: number;
    result_employee: UserItem;
}

export interface UserItem {
    department_id: number;
    employee_annotation: string;
    employee_code: string;
    employee_created_at: string;
    employee_email: string;
    employee_id: number;
    employee_nameen: string;
    employee_nameth: string;
    employee_oid: string;
    employee_position: string;
    employee_level: string;
    employee_status: string;
    employee_supervisor: string;
    employee_usertype: string;
    evaluation_id?: number;
    evaluator_name?: string;
    evaluation_created_at?: string;
    evaluation_totalscore?: number;
}

export interface ResultEvaluationItem {
    evaluation_id: number;
    employee_id: number;
    evaluator_id: number;
    evaluation_totalscore: number;
    evaluation_round: string;
    evaluation_status: string;
    evaluation_created_at: string;
    evaluation_created_at_date: string;
    employee_nameen: string;
    employee_position: string;
    employee_level?: string;
    evaluator_name?: string;
}

export interface EmployeeItem {
    employee_id: number;
    employee_code: string;
    employee_nameen: string;
    employee_nameth: string;
    employee_position: string;
    employee_supervisor: string;
    employee_usertype: string;
    employee_email: string;
    employee_level: string;
    employee_status: string;
    employee_annotation: string;
    employee_startdate: string;
}

export interface ModalItem {
    showModal: boolean;
    handleCloseModal: () => void;
}

export interface PartItem {
    part_id: number;
    part_no: string;
    part_name: string;
}

export interface EvaluationQuestionItem {
    evaluation_question_id: number;
    evaluation_question_section: string;
    evaluation_question_text: string;
    evaluation_question_weight: number;
    evaluation_question_group: string;
    evaluation_question_important: string;
    part_id: number;
    part_name: string;
    part_no?: string;
}

export interface EvaluationSubmitItem {
    comment: string;
    group: string;
    part_id: number;
    questionid: number;
    score: number;
    weight: number;
}

export interface CheckStatusItem {
    evaluation_question_id: number;
    checked: boolean;
}

export interface EvalItemResult {
    weight: number;
    score: number;
    comment: string;
}

export interface GroupCheck {
    check: number;
}
