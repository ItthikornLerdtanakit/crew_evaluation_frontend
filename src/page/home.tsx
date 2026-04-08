import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

// นำเข้ามาจาก Bootstrap
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

import type { CustomJwtPayload, ResultEvaluationItem } from './component/interfaces';

import { CustomSelect } from './customselect';
import Navbarback from './component/navbar/navbarback';
import Navbarlogout from './component/navbar/navbarlogout';
import Footer from './component/footer';
import { loading } from './component/sweetalerttwo';
import { get_result_evaluation } from './component/connectdatabase';

import { BsCaretDownFill, BsCaretRightFill } from 'react-icons/bs';

const Home = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem(import.meta.env.VITE_TOKEN)!;
    const decode = jwtDecode<CustomJwtPayload>(token);
    const user = decode.result_employee;
    const now = new Date();
    const get_period = `${now.getMonth() + 1 <= 6 ? 1 : 2}/${now.getFullYear()}`;

    useEffect(() => {
        document.title = 'Home';
        get_database();
    }, []);

    const [Evaluation, setEvaluation] = useState<ResultEvaluationItem[]>([]);
    const [Round, setRound] = useState<string[]>([]);
    const [Year, setYear] = useState<{ value: string, label: string }[]>([]);
    const [SelectedYear, setSelectedYear] = useState('');
    const get_database = async () => {
        loading('');
        const result: ResultEvaluationItem[] = await get_result_evaluation(user.employee_id);
        const newresult = result.map(item => ({ ...item, round: item.evaluation_round.replace('-', '/') }));
        setEvaluation(newresult);
        const rounds = [...new Set(newresult.map(item => item.evaluation_round))];
        setRound(rounds);
        const round_years = [...new Set(rounds.map(r => r.split('-')[1]))];
        const yearOptions = round_years.map(year => ({ value: year, label: 'Year: ' + year }));
        setYear(yearOptions);
        setSelectedYear(yearOptions[0]?.value);
        const round = rounds.filter(item => item.split('-')[1] === yearOptions[0].value);
        setFilterRound(round);
        loading('success');
    }

    // เมื่อมีการเลือก select แล้วให้ทำการเปลี่ยนแปลง
    const [FilterRound, setFilterRound] = useState<string[]>([]);
    const selectonchange = (value: string) => {
        setSelectedYear(value);
        const round = Round.filter(item => item.split('/')[1] === value);
        setFilterRound(round);
    }

    // ทำปุ่มแสดง/ซ่อนกล่องข้อความ
    const [openRounds, setOpenRounds] = useState<string[]>([]);
    useEffect(() => {
        if (FilterRound && FilterRound.length > 0) {
            setOpenRounds(FilterRound);
        }
    }, [FilterRound]);

    const toggleRound = (round: string) => {
        if (openRounds.includes(round)) {
            setOpenRounds(openRounds.filter(r => r !== round));
        } else {
            setOpenRounds([...openRounds, round]);
        }
    };

    // เมื่อกดไปยังหน้า result โดยการส่งข้อมูลไปหน้านั้นด้วย
    const redirect = (data: ResultEvaluationItem) => {
        let data_new = user;
        // เพิ่ม key ใหม่
        data_new = {
            ...data_new,
            evaluation_id: data.evaluation_id,
            evaluator_name: data.employee_nameen,
            evaluation_created_at: data.evaluation_created_at,
            evaluation_totalscore: data.evaluation_totalscore
        };
        navigate('/result', { state: data_new });
    }

    return (
        <Container fluid>
            {user.employee_usertype === 'Team Leader' || user.employee_usertype === 'Cabin Leader' ? (
                <Navbarback />
            ) : (
                <Navbarlogout />
            )}
            <Row style={{flex: 1}}>
                <Col md={12}>
                    <Row className='titles mt-4'>
                        <p>Crew Evaluation</p>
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
                    <Row>
                        <Col md={12} className='mb-2'>
                            <CustomSelect value={SelectedYear} onChange={(value) => selectonchange(value)} options={Year} width='100%' dot={false} error={false} />
                        </Col>
                    </Row>
                    {FilterRound && FilterRound.length > 0 ? FilterRound.map((round) => (
                        <div key={round}>
                            <Row className='title_round'>
                                <Col className='col-12 mt-2'>
                                    <div className="evaluation-header">
                                        <span>Evaluation Round - {round.replace('-', '/')}</span>
                                        <button className='toggle-button' onClick={() => toggleRound(round)}>
                                            {openRounds.includes(round) ? <BsCaretDownFill /> : <BsCaretRightFill />}
                                        </button>
                                    </div>
                                </Col>
                                <Col className='col-2 mt-2'>
                                </Col>
                            </Row>
                            {openRounds.includes(round) && (
                            <Row className='mt-2 cardtext'>
                                {Evaluation?.filter(item => item.evaluation_round === round).map(data => (
                                    <div key={data.evaluation_id} className='card'>
                                        <Row>
                                            <Col className='col-5'>
                                                <p className='headertext mb-2'>Leader Name:</p>
                                                <p className='headertext mb-2'>Date Evaluation:</p>
                                                <p className='headertext mb-2'>Score:</p>
                                                <p className='headertext mb-2'>Evaluation Status:</p>
                                            </Col>
                                            <Col className='col-7'>
                                                <p className='mb-2'>{data.employee_nameen}</p>
                                                <p className='mb-2'>{data.evaluation_created_at}</p>
                                                <p className='mb-2'>{data.evaluation_totalscore.toFixed(1)} / 5.0</p>
                                                <p style={{color: data.evaluation_status === 'Pass' ? 'green' : 'red'}} className='mb-2'>{data.evaluation_status}</p>
                                            </Col>
                                            <Col className='col-12' style={{display: 'flex', justifyContent: 'flex-end'}}>
                                                <button className='textlink' onClick={() => redirect(data)}>
                                                    Evaluation details {'>>'}
                                                </button>
                                            </Col>
                                        </Row>
                                    </div>
                                ))}
                            </Row>
                            )}
                        </div>
                    )) : (
                        <Row>
                            <Col md={12} className='midpoint'>
                                <p className='mt-4' style={{fontSize: '18px', color: 'gray'}}>No evaluation results available.</p>
                            </Col>
                        </Row>
                    )}
                </Col>
            </Row>
            <Footer />
        </Container>

    )
}

export default Home;