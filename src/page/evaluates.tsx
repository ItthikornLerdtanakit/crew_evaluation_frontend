import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// นำเข้ามาจาก Bootstrap
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';

import type { CustomJwtPayload, UserItem, PartItem, EvaluationQuestionItem, EvaluationSubmitItem, CheckStatusItem } from './component/interfaces';

import { CustomSelect } from './customselect';
import Navbars from './component/navbar/navbarback';
import Footer from './component/footer';
import { get_part, get_evaluation, save_evaluation } from './component/connectdatabase';
import { loading, alertquestion, alertwarning, alertsmall, alertsuccessredirect } from './component/sweetalerttwo';
import Modalcomment from './component/modal/modalcomment';
const Evaluates = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const token = localStorage.getItem(import.meta.env.VITE_TOKEN)!;
    const decode = jwtDecode<CustomJwtPayload>(token);
    const user = decode.result_employee;

    // ข้อมูลใน Select
    const Options_Rating = [{ value: 1, label: String(1) }, { value: 2, label: String(2) }, { value: 3, label: String(3) }, { value: 4, label: String(4) }, { value: 5, label: String(5) }];

    // โหลดข้อมูลเมื่อเริ่มต้น
    const [Employee, setEmployee] = useState<UserItem>();
    useEffect(() => {
        document.title = 'Crew Evaluation';
        if (!location.state) {
            navigate(-1);
        }
        setEmployee(location.state);
        get_database();
    }, []);

    // ดึวข้อมูลจากฐานข้อมูลออกมา
    const [Part, setPart] = useState<{ value: number, label: string, partno: string }[]>([]);
    const [SelectedPartID, setSelectedPartID] = useState(0);
    const [SelectedPart, setSelectedPart] = useState('');
    const [Eval, setEval] = useState<EvaluationQuestionItem[]>([]);
    const get_database = async () => {
        loading('');
        const result_part: PartItem[] = await get_part();
        const results: EvaluationQuestionItem[] = await get_evaluation();
        let partfilter, evlfilter;
        if (location.state.employee_usertype === 'Cabin Crew') {
            partfilter = result_part.filter(item => item.part_no !== 'part4');
            evlfilter = results.filter(item => item.part_id !== 4);
        } else {
            partfilter = result_part;
            evlfilter = results;
        }
        setSelectedPartID(partfilter[0].part_id);
        setSelectedPart(partfilter[0].part_name);
        const options = partfilter.map(part => ({
            value: part.part_id,
            label: part.part_name,
            partno: part.part_no.replace(/([a-zA-Z]+)(\d+)/, '$1 $2').replace(/^./, c => c.toUpperCase())
        }));
        setPart(options);
        setEval(evlfilter);
        loading('success');
    }

    // ทุกครั้งที่กด
    const [checked, setChecked] = useState([{}]);
    const handleChange = (evaluation_question_id: number) => {
        setChecked((prev) => ({
            ...prev,
            [evaluation_question_id]: !prev[evaluation_question_id],
        }));
    };

    // ฟังก์ชันเช็คว่า group นั้นๆ ติ๊กครบหมดมั้ย
    const isGroupAllChecked = (groupName: string) => {
        const checkboxesInGroup = Eval.filter(
            item => item.evaluation_question_section === 'two' && item.evaluation_question_group === groupName
        );
        // ถ้าไม่มี checkbox เลย return false
        if (!checkboxesInGroup.length) return false;
        return checkboxesInGroup.every(item => checked[item.evaluation_question_id]);
    };

    // รวมว่ามีกลุ่มทั้งหมด
    const getTotalGroups = () => {
        if (!Eval) return 0;
        const uniqueGroups = [...new Set(Eval.map(item => item.evaluation_question_group))];
        return uniqueGroups.length;
    };

    // รวมคะแนนทั้งหมด
    const [groupRatings, setGroupRatings] = useState<{ [Key: string]: number }>({});
    const getTotalScore = () => {
        if (!Eval) return 0;
        const uniqueGroups = [...new Set(Eval.map(item => item.evaluation_question_group))];
        let total = 0;
        for (const group of uniqueGroups) {
            const isChecked = isGroupAllChecked(group);
            const rating = groupRatings[group];   // ดึงออกมาก่อน (จะชัดกว่า)
            if (isChecked && rating !== undefined) {
                total += rating;
            }
        }

        return total;
    };

    // Modal and comment functionality
    const [comments, setComments] = useState<{ [key: string]: string }>({});
    const [showModal, setShowModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState('');
    const [commentText, setCommentText] = useState('');
    const CommentEval = (group: string) => {
        setSelectedGroup(group);
        setCommentText(comments[group] || '');
        setShowModal(true);
    };
    const handleCommentChange = (value: string) => setCommentText(value);
    const handleCloseModal = () => setShowModal(false);

    // เมื่อทำการบันทึก comment
    const SubmitComment = () => {
        setComments(prev => ({
            ...prev,
            [selectedGroup]: commentText || '-'
        }));
        setShowModal(false);
    };

    // ควบคุมปุ่มก่อนหน้าและถัดไป
    const btn_part = (txt: string) => {
        let number = 0
        if (txt === 'next') {
            number = SelectedPartID + 1;
        } else if (txt === 'prev') {
            number = SelectedPartID - 1;
        }
        const partlast = Part.find(item => item.value === number)!;
        setSelectedPartID(partlast.value ?? 0);
        setSelectedPart(partlast.label);
    }

    // 4. เก็บคะแนนแต่ละ group (group ที่ติ๊กครบและเลือกคะแนนเท่านั้น, ไม่ครบเป็น 0)
    const condition_four = (uniqueGroups: string[]) => {
        const results = [];
        const invalidGroups = [];
        for (const group of uniqueGroups) {
            const questionData = Eval.filter(item => item.evaluation_question_group === group);
            const questionItem = questionData;
            const questionid = questionItem[0]?.evaluation_question_id || 0;
            const weight = questionItem[0]?.evaluation_question_weight || 0;
            const part_id = questionItem[0]?.part_id || 0;
            let score = 0;
            if (isGroupAllChecked(group)) {
                score = groupRatings[group] || 0;
            }
            let comment = (comments[group] || '').trim();
            if (score === 0) {
                comment = '-';
            } else if (score <= 3 && (!comment || comment === '-')) {
                invalidGroups.push(group);
            } else if (score > 3 && !comment) {
                comment = '-';
            }
            results.push({ group, questionid, part_id, weight, score, comment });
        }
        if (invalidGroups.length) {
            alertwarning(`Please provide a comment for group(s): <b>${invalidGroups.join(', ')}</b> where score is less than or equal to 3.`);
            return;
        }
        return results;
    }

    // 6. เช็คจุดสำคัญมีเงื่อนไขดังนี้ (โดยมีหลาย Part)
    //    - ถ้า Part ไหนมีหัวข้อ Important ทั้งหมดให้ทำเช็คแค่คะแนนรวม ไม่เช็คคะแนนรายหัวข้อ ถ้าคะแนนรวมต่ำกว่า 3 ให้ Fail
    //    - ถ้า Part ไหนมีหัวข้อ Important บางหัวข้อให้เช็คเฉพาะหัวข้อที่มี Important ถ้ามีคะแนนต่ำกว่า 3 ให้ Fail
    //    - ถ้า Part ไหนมีหัวข้อ UnImportant ให้เช็คทั้งหมดที่มี UnImportant ของทุก Part โดยถ้า Unimportant มีคะแนนต่ำกว่า 3 มากกว่า 1 คนให้ Fail
    //    - และคะแนนรวมทั้งหมดถ้าต่ำกว่า 3 ให้ Fail
    const condition_six = (results: EvaluationSubmitItem[]) => {
        // Map group กับ part_id
        const resultsByPart = resultsByParts(results);
        for (const [partId, partResults] of Object.entries(resultsByPart)) {
            const groupsInThisPart = new Set(partResults.map(r => r.group));
            const itemsInThisPart = Eval.filter(item =>
                item.part_id === Number(partId) && groupsInThisPart.has(item.evaluation_question_text)
            );
            const importantItems = itemsInThisPart.filter(item => item.evaluation_question_important === 'important');
            const allImportant = importantItems.length === itemsInThisPart.length;
            if (allImportant) {
                const avg = partResults.reduce((sum, r) => sum + (Number(r.score) || 0), 0) / partResults.length;
                if (avg < 3) return 'Fail';
            } else {
                const hasLowImportant = importantItems.some(item => {
                    const score = partResults.find(r => r.group === item.evaluation_question_group)?.score || 0;
                    return score < 3;
                });
                if (hasLowImportant) return 'Fail';
            }
        }
        const unimportantItems = Eval.filter(item => item.evaluation_question_important === 'unimportant');
        let unimportantFails = 0;
        for (const item of unimportantItems) {
            const group = item.evaluation_question_group;
            const score = results.find(r => r.group === group)?.score || 0;
            if (score < 3 && ++unimportantFails > 1) return 'Fail';
        }
        const totalAvg = results.reduce((sum, r) => sum + (Number(r.score) || 0), 0) / results.length;
        if (totalAvg < 3) return 'Fail';
        return 'Pass';
    }

    const resultsByParts = (results: EvaluationSubmitItem[]) => {
        const resultsByPart: Record<number, EvaluationSubmitItem[]> = {};
        for (const r of results) {
            const hit = Eval.find(e => e.evaluation_question_group === r.group);
            r.part_id = hit?.part_id ?? 0;
            if (!resultsByPart[r.part_id]) resultsByPart[r.part_id] = [];
            resultsByPart[r.part_id].push(r);
        }
        return resultsByPart;
    }


    // กดปุ่มส่งเมื่อทำประเมืืนเสร็ต
    const submit_eval = async () => {
        const uniqueGroups = [...new Set(Eval.map(item => item.evaluation_question_group))];
        // 2. เช็ค group ที่ติ๊กครบแต่ยังไม่ได้เลือกคะแนน (alert)
        let isValid = true;
        let missingRatingGroups: string[] = [];
        for (const group of uniqueGroups) {
            if (isGroupAllChecked(group)) {
                if (!groupRatings[group]) {
                    isValid = false;
                    missingRatingGroups.push(group);
                }
            }
        }
        if (!isValid) {
            alertwarning('Please select a rating in the group: <b>' + missingRatingGroups.join(', ') + '</b>');
            return;
        }
        loading('');
        // 3. เช็คว่าแต่ละ Part มีการติ๊ก checkbox หรือไม่
        const allParts = [...new Set(Eval.map(item => item.part_id))];
        let missingParts: string[] = [];
        for (const part of allParts) {
            // ตรวจสอบว่า Part ไหนที่ยังไม่มีการติ๊ก
            const partCheckboxIds = Eval.filter(item => item.part_id === part).map(item => item.evaluation_question_id);
            const partChecked = partCheckboxIds.some(id => checked[id]);
            if (!partChecked) {
                // ดึงชื่อ Part
                const partName = Eval.find(item => item.part_id === part)?.part_name || `Part ${part}`;
                missingParts.push(partName);
            }
        }
        // ถ้ามี Part ไหนที่ยังไม่ได้ทำ จะขึ้น alert แบบคำถาม
        if (missingParts.length > 0) {
            const confirmResult = await alertquestion(`You haven't evaluated the following parts: <b>${missingParts.join(', ')}.</b> Would you like to proceed?`);
            if (!confirmResult.isConfirmed) return;
        }

        // 4. เก็บคะแนนแต่ละ group (group ที่ติ๊กครบและเลือกคะแนนเท่านั้น, ไม่ครบเป็น 0)
        const results = condition_four(uniqueGroups);
        if (!results) return;
        
        // 5. เก็บสถานะ checkbox ทุกข้อ
        const allCheckStates = Eval.filter(item => item.evaluation_question_section === 'two').map(item => ({ evaluation_question_id: item.evaluation_question_id, checked: !!checked[item.evaluation_question_id] }));
        // 6. เช็คหัวข้อที่สำคัญ (evaluation_question_importent === 'importent')
        const status_eval = condition_six(results);

        // ส่งข้อมูล
        senddata(Employee!.employee_id, user.employee_id, results, allCheckStates, Number((getTotalScore() / getTotalGroups()).toFixed(1)), status_eval);
        
    }

    const senddata = async (employee_id: number, supervisor_id: number, results: EvaluationSubmitItem[], allCheckStates: CheckStatusItem[], total: number, status_eval: string) => {
        const result = await save_evaluation(employee_id, supervisor_id, results, allCheckStates, total, status_eval);
        console.log(result);
        if (result === 'success') {
            alertsuccessredirect('Evaluation saved successfully.');
        } else {
            alertsmall('error', 'Please contact the system administrator.');
        }
    }

    return (
        <Container fluid id='footer'>
            <Navbars />
            <Row style={{ flex: 1 }}>
                <Col md={12}>
                    <Row className='titles mt-4'>
                        <p>Crew Evaluation</p>
                    </Row>
                    <Row className='mt-2 midpoint'>
                        <div className='card   '>
                            <Row>
                                <Col className='col-4'>
                                    <p className='headertext mb-2'>NokID:</p>
                                    <p className='headertext mb-2'>Name:</p>
                                    <p className='headertext mb-2'>Position:</p>
                                    <p className='headertext mb-3'>Evaluator:</p>
                                </Col>
                                <Col className='col-8'>
                                    <p className='mb-2'>{Employee?.employee_code}</p>
                                    <p className='mb-2'>{Employee?.employee_nameen}</p>
                                    <p className='mb-2'>{Employee?.employee_position}</p>
                                    <p className='mb-2'>{user.employee_nameen}</p>
                                </Col>
                            </Row>
                        </div>
                    </Row>
                    <Row className='midpoint'>
                        <Col md={7}>
                            <p style={{ textAlign: 'center' }}>Crew Evaluation Progress Bar</p>
                            <ul id='progressbar' className='text-center midpoint'>
                                {Part?.map(data => (
                                    <li key={data.value} data-step={data.value} className={`step0 ${SelectedPartID >= data.value ? 'active' : ''} ${SelectedPartID > data.value ? 'success' : ''}`}>
                                        <span className='step-label'>{data.partno}</span>
                                    </li>
                                ))}
                            </ul>
                        </Col>
                        <Col md={7}>
                            <Table className='tables'>
                                <thead>
                                    <tr>
                                        <th colSpan={3} style={{ textAlign: 'left' }}>{SelectedPart}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Eval?.filter(data => data.part_id === SelectedPartID).map((data, index) => {
                                        if (data.evaluation_question_section === 'one') {
                                            // ข้อความตัวหน้า: รวม cell 1,2 เป็นข้อความ, cell 3 = select+ปุ่ม
                                            return (
                                                <tr key={index + 1}>
                                                    <td colSpan={2} style={{ fontWeight: 700, fontSize: 16, backgroundColor: '#dcdcdc', whiteSpace: isGroupAllChecked(data.evaluation_question_group) ? 'normal' : 'nowrap', maxWidth: '40vw' }}>
                                                        {data.evaluation_question_text}
                                                    </td>
                                                    <td style={{ textAlign: 'center', backgroundColor: '#dcdcdc', verticalAlign: 'middle', padding: 0 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                                            <span style={{ fontSize: '14px', paddingRight: '10px' }}>
                                                                {isGroupAllChecked(data.evaluation_question_group) ?
                                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: 170 }}>
                                                                        <CustomSelect value={groupRatings[data.evaluation_question_group]} onChange={(value) => setGroupRatings(prev => ({ ...prev, [data.evaluation_question_group]: value }))} options={Options_Rating} width='100%' dot={false} error={false} />
                                                                        <Button variant='warning' size='sm' className='btncomment' onClick={() => CommentEval(data.evaluation_question_group)}>Comment</Button>
                                                                    </div>
                                                                    :
                                                                    <span style={{ fontWeight: '700' }}>Score: 0.0</span>
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        } else {
                                            // รายการย่อย: cell 1 = checkbox/ว่าง, cell 2+3 รวมกัน = ข้อความ
                                            return (
                                                <tr key={index + 1}>
                                                    <td style={{ textAlign: 'center', verticalAlign: 'middle', width: 40 }}>
                                                        {data.evaluation_question_section === 'two' ? (
                                                            <input className='form-check-input' type='checkbox' name={data.evaluation_question_group} checked={!!checked[data.evaluation_question_id]} onChange={() => handleChange(data.evaluation_question_id)} />
                                                        ) : null}
                                                    </td>
                                                    <td colSpan={2} style={{ fontSize: 14, fontWeight: 400 }}>
                                                        {data.evaluation_question_section === 'three' ? (
                                                            <span className='dot'>•</span>
                                                        ) : null}
                                                        {data.evaluation_question_text}
                                                    </td>
                                                </tr>
                                            );
                                        }
                                    })}
                                    {Eval?.filter(data => data.part_id === SelectedPartID).length > 0 ? (
                                        <tr>
                                            <td colSpan={2} style={{ fontWeight: 700 }}>
                                                <span>Sub-Total : {(Eval.filter(data => data.part_id === SelectedPartID && data.evaluation_question_section === 'one').reduce((sum, item) => { const group = item.evaluation_question_group; const value = groupRatings[group] || 0; return sum + value; }, 0) / Eval.filter(data => data.part_id === SelectedPartID && data.evaluation_question_section === 'one').length || 0).toFixed(1)}</span>
                                            </td>
                                            <td colSpan={1} style={{ textAlign: 'right', fontWeight: 700 }}>
                                                <span>Total : {(getTotalScore() / getTotalGroups()).toFixed(1)}</span>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr>
                                            <td colSpan={3} style={{ textAlign: 'center', fontWeight: 700 }}>
                                                <span>There are no questions for evaluation in this part.</span>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={12} className='midpoint mb-3'>
                            {SelectedPartID > 0 && [
                                SelectedPartID !== 1 && (
                                    <Button key='prev' variant='warning' className='btns' style={{ width: '300px' }} onClick={() => btn_part('prev')}>Previous</Button>
                                ),
                                SelectedPartID < Part.length && (
                                    <Button key='next' variant='warning' className='btns' style={{ width: '300px' }} onClick={() => btn_part('next')}>Next</Button>
                                ),
                                SelectedPartID === Part.length && (
                                    <Button key='submit' variant='warning' className='btns' style={{ width: '300px' }} onClick={submit_eval}>Submit</Button>
                                )
                            ]}
                        </Col>
                    </Row>
                </Col>
            </Row>
            <Modalcomment showModal={showModal} handleCloseModal={handleCloseModal} selectedGroup={selectedGroup} commentText={commentText} handleCommentChange={handleCommentChange} SubmitComment={SubmitComment} />
            <Footer />
        </Container>
    )
}

export default Evaluates;