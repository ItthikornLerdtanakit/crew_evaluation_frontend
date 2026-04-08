// AuthGuard.jsx
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

import type { CustomJwtPayload } from './interfaces';

type UserType = 'user' | 'CabinCrew' | 'CabinLeader' | 'TeamLeader' | 'OBESup' | 'admin';

// กติกาสิทธิ์ของแต่ละ level (แก้ได้ที่นี่)
const ACCESS = {
    CabinCrew: { allowed: ['/home', '/result'], default: '/home' }, // 42200 - Cabin Crew
    CabinLeader: { allowed: ['/menu', '/home', '/crew', '/evaluates', '/result'], default: '/menu' }, // 42200 - Cabin Leader
    TeamLeader: { allowed: ['/menu', '/home', '/crew', '/evaluates', '/result'], default: '/menu' }, // 42200 - Team Leader
    OBESup: { allowed: ['/crew', '/evaluates', '/result'], default: '/crew' }, // 42200 - OBE Leader
    user: { allowed: ['/crew', '/evaluatelist', '/result'], default: '/crew' }, // 42000 - user
    admin: { allowed: ['/crew', '/evaluatelist', '/result'], default: '/crew' }, // admin
};

// หน้าล็อกอิน (index.jsx)
const LOGIN_PATHS = new Set(['/', '/index']);

// ตัด / ท้าย path ให้เทียบง่าย
const normalizePath = (p: string) => {
    if (!p) return '/';
    const s = p.replace(/\/+$/, '');
    return s.length ? s : '/';
};

// อ่าน level จาก JWT (รองรับ crew_level หรือ level)
const getLevelFromToken = (token: string) => {
    try {
        const payload = jwtDecode<CustomJwtPayload>(token);
        return String(payload.result_employee.employee_usertype).replaceAll(/\s+/g, '');
    } catch {
        return null;
    }
};

// เช็กสิทธิ์ตาม prefix (ตรง path หรือเป็น path ย่อย)
const hasAccess = (usertype: UserType, path: string) => {
    const rule = ACCESS[usertype];
    if (!rule) return false;
    return rule.allowed.some((base) => path === base || path.startsWith(base + '/'));
};

const AuthGuard = () => {
    const path = normalizePath(useLocation().pathname);
    const token = localStorage.getItem(import.meta.env.VITE_TOKEN);
    const isLoginPage = LOGIN_PATHS.has(path);
    // ยังไม่ล็อกอินให้เข้าได้เฉพาะหน้า /
    if (!token) return isLoginPage ? <Outlet /> : <Navigate to='/' replace />;
    // มี token ให้หา usertype และกติกา
    const usertype = getLevelFromToken(token);
    const rule = ACCESS[usertype as keyof typeof ACCESS];
    // token เสีย หรือ usertype ไม่รู้จักให้กลับหน้า /
    if (!rule) return <Navigate to='/' replace />;
    // ล็อกอินแล้ว ไม่ให้เข้า / (index) ให้ส่งไป default ของ usertype
    if (isLoginPage) return <Navigate to={rule.default} replace />;
    // มีสิทธิ์ → แสดงหน้า; ไม่มีสิทธิ์ ให้ส่งไป default ของ usertype
    return hasAccess(usertype as keyof typeof ACCESS, path) ? <Outlet /> : <Navigate to={rule.default} replace />;
};

export default AuthGuard;