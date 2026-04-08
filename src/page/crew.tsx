import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// นำเข้ามาจาก Bootstrap
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Table from 'react-bootstrap/esm/Table';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';

import type { CustomJwtPayload, EmployeeItem as BaseEmployeeItem } from './component/interfaces';

import Navbarback from './component/navbar/navbarback';
import Navbarlogout from './component/navbar/navbarlogout';
import Footer from './component/footer';

import { loading } from './component/sweetalerttwo';
import { get_evaluator } from './component/connectdatabase';

// การนำเข้าและประกาศ Object ให้กับรูป Icon สำหรับ React
import { GoChevronRight } from 'react-icons/go';
import { FaSearch } from 'react-icons/fa';

interface EmployeeItem extends BaseEmployeeItem {
    status?: number;
    evaluator_name?: string;
    evaluation_status?: string;
}

const Crew = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem(import.meta.env.VITE_TOKEN)!;
    const decode = jwtDecode<CustomJwtPayload>(token);
    const user = decode.result_employee;
    const now = new Date();
    const get_period = `${now.getMonth() + 1 <= 6 ? 1 : 2}/${now.getFullYear()}`;
    
    useEffect(() => {
        document.title = 'Crew Evaluation List';
        get_database();
    }, []);

    const [Employee, setEmployee] = useState<EmployeeItem[]>([]);
    const [FilterEmployee, setFilterEmployee] = useState<EmployeeItem[]>([]);
    const get_database = async () => {
        loading('');
        const result = await get_evaluator(user.employee_usertype, user.employee_id);
        setEmployee(result);
        setFilterEmployee(result)
        loading('success');
    }

    const redirect = (data: EmployeeItem) => {
        if (user.employee_usertype === 'user' || user.employee_usertype === 'admin') {
            navigate('/evaluatelist', { state: data });
        } else if (data.status) {
            let data_crew = data;
            // เพิ่ม key ใหม่
            data_crew = {
                ...data_crew,
                evaluator_name: user.employee_nameen
            };
            navigate('/result', { state: data_crew });
        } else {
            navigate('/evaluates', { state: data });
        }
    }

    // ค้นหารายขื่อพนักงาน
    const search = (value: string) => {
        const keyword = value.toLowerCase();
        const result = Employee.filter(emp => emp.employee_code.toLowerCase().includes(keyword) || emp.employee_nameen.toLowerCase().includes(keyword));
        setFilterEmployee(result);
    }

    return (
        <Container fluid>
        {user.employee_level === 'level_2' || user.employee_level === 'level_3' || user.employee_level === 'level_4' ? (
            <Navbarback />
        ) : (
            <Navbarlogout />
        )}
        <Row style={{flex: 1}}>
            <Col md={12}>
                <Row className='mt-4'>
                    <p className='titles'>Crew Evaluation List</p>
                </Row>
                <Row className='midpoint cardtext'>
                    <div className='card'>
                        <Row>
                            <Col className='col-5'>
                                <p className='headertext mb-2'>NOKID:</p>
                                <p className='headertext mb-2'>Name:</p>
                                <p className='headertext mb-2'>Position:</p>
                                <p className='headertext mb-2'>Round:</p>
                            </Col>
                            <Col className='col-7'>
                                <p className='mb-2'>{user.employee_code}</p>
                                <p className='mb-2'>{user.employee_nameen}</p>
                                <p className='mb-2'>{user.employee_position}</p>
                                <p>{get_period}</p>
                            </Col>
                        </Row>
                    </div>
                </Row>
                <Row className='midpoint'>
                    <Col md={7} className='mb-2'>
                        <Form style={{ width: '100%' }} onSubmit={(e) => { e.preventDefault(); }}>
                            <Form.Group>
                                <InputGroup className='inputgroups' id='inputgroups_nokid'>
                                    <InputGroup.Text className='inputicon'><FaSearch /></InputGroup.Text>
                                    <Form.Control type='text' id='search' onChange={(e) => search(e.target.value)} placeholder='Search your Nok ID or FirstName - LastName' />
                                </InputGroup>
                            </Form.Group>
                        </Form>
                    </Col>
                    <Col md={7}>
                        <Table className='tables'>
                            <thead className='theadtext'>
                                <tr>
                                    <th style={{ verticalAlign: 'middle' }}>NokID</th>
                                    <th style={{ verticalAlign: 'middle' }}>Name</th>
                                    <th style={{ verticalAlign: 'middle' }}>Result</th>
                                    <th style={{ width: 40 }}></th>
                                </tr>
                            </thead>
                            <tbody className='tbodytext'>
                                {FilterEmployee?.map(data => (
                                    <tr key={data.employee_id} style={{cursor: 'pointer' }} onClick={() => redirect(data)}>
                                        <td style={{ verticalAlign: 'middle' }}>{data.employee_code}</td>
                                        <td style={{ verticalAlign: 'middle' }}>{data.employee_nameen}</td>
                                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                                            {data.status! > 0 && (
                                                <span className='checkicon' style={{color: data.evaluation_status === 'Pass' ? 'green' : 'red'}}>{data.evaluation_status}</span>
                                            )}
                                        </td>
                                        <td style={{ fontSize: 20, verticalAlign: 'middle', padding: 0 }}><GoChevronRight /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Col>
                </Row>
            </Col>
        </Row>
        <Footer />
    </Container>

    )
}

export default Crew;