import axios from 'axios';

const ipaddress = import.meta.env.VITE_IPADDRESS;

import type { EvaluationSubmitItem, CheckStatusItem } from './interfaces';

// ตรวจสอบสิทธิ์ว่ามีสิทธิ์การเข้าถึงหรือไม่
export const check_permission = async (oid: string) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_CHECK_PERMISSION, { oid });
        return response.data
    } catch (error) {
        console.error(error);
    }
}

// ออกจากระบบและเคลียร์ session ทุกอย่าง
export const logout = async () => {
    localStorage.removeItem(import.meta.env.VITE_TOKEN);
    globalThis.location.href = import.meta.env.VITE_REDIREACT_APPCENTER;
}

// ดึงข้อมูลชื่อ Part
export const get_part = async () => {
    try {
        const response = await axios.get(ipaddress + import.meta.env.VITE_PART);
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูลคำถามการประเมิน
export const get_evaluation = async () => {
    try {
        const response = await axios.get(ipaddress + import.meta.env.VITE_EVAL_QUESTION);
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูลผู้ประเมิน
export const get_evaluator = async (level: string, supervisor: number, status: string) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_EVALUATOR, { level, supervisor, status });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูลผู้ประเมินรายคน
export const get_evaluator_person = async (employeeid: string) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_EVALUATOR_PERSON, { employeeid });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// บันทึกข้อมูลการประเมิน
export const save_evaluation = async (employee: number, supervisor: number, evaluation_group: EvaluationSubmitItem[], evaluation_item: CheckStatusItem[], total: number, status: string) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_SAVE_EVALUATION, { employee, supervisor, evaluation_group, evaluation_item, total, status });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูบผลการประเมินของลูกเรือ
export const get_result_evaluation = async (id: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_RESULT_EVALUATION, { id });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูบผลการประเมินของลูกเรือสำหรับหัวข้อใหญ่
export const get_result_evaluation_group = async (id: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_RESULT_EVALUATION_GROUP, { id });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// ดึงข้อมูบผลการประเมินของลูกเรือสำหรับหัวข้อย่อย
export const get_result_evaluation_item = async (id: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_RESULT_EVALUATION_ITEM, { id });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}