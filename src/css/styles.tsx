export const customStylesYear = {
    control: (provided: any) => ({
        ...provided,
        width: '100%',  // คงความกว้างเดิม
        height: '40px',
        minHeight: '30px',
        borderRadius: '10px',
        border: '2px solid black',
        padding: '0 8px',
        display: 'flex',
        alignItems: 'center'
    }),
    dropdownIndicator: (provided: any) => ({
        ...provided,
        padding: '0',
        color: '#aaa',
        marginRight: '0',  // เพิ่มระยะห่างระหว่างข้อความและลูกศร
        fontSize: '10px',  // ลดขนาดไอคอนลง
        backgroundColor: 'transparent',  // ทำให้พื้นหลังโปร่งใส
    }),
    indicatorSeparator: (provided: any) => ({
        ...provided,
        display: 'none',
    }),
    option: (provided: any) => ({
        ...provided,
        fontSize: '14px',
        padding: '8px',
    }),
};

export const customStylesPart = {
    control: (provided: any) => ({
        ...provided,
        width: '100%',  // คงความกว้างเดิม
        height: '40px',
        minHeight: '30px',
        fontSize: '14px',
        borderRadius: '10px',
        border: '1px solid #dcdcdc',
        padding: '0 8px',
        display: 'flex',
        alignItems: 'center'
    }),
    dropdownIndicator: (provided: any) => ({
        ...provided,
        padding: '0',
        color: '#aaa',
        marginRight: '0',  // เพิ่มระยะห่างระหว่างข้อความและลูกศร
        fontSize: '10px',  // ลดขนาดไอคอนลง
        backgroundColor: 'transparent',  // ทำให้พื้นหลังโปร่งใส
    }),
    indicatorSeparator: (provided: any) => ({
        ...provided,
        display: 'none',
    }),
    option: (provided: any) => ({
        ...provided,
        fontSize: '14px',
        padding: '8px',
    }),
};

export const customStylesRating = {
    control: (provided: any) => ({
        ...provided,
        width: '80px',  // คงความกว้างเดิม
        height: '30px',
        minHeight: '30px',
        fontSize: '14px',
        borderRadius: '30px',
        border: '1px solid #dcdcdc',
        padding: '0 8px',
        display: 'flex',
        alignItems: 'center'
    }),
    dropdownIndicator: (provided: any) => ({
        ...provided,
        padding: '0',
        color: '#aaa',
        marginRight: '0',  // เพิ่มระยะห่างระหว่างข้อความและลูกศร
        fontSize: '10px',  // ลดขนาดไอคอนลง
        backgroundColor: 'transparent',  // ทำให้พื้นหลังโปร่งใส
    }),
    indicatorSeparator: (provided: any) => ({
        ...provided,
        display: 'none',
    }),
    option: (provided: any) => ({
        ...provided,
        fontSize: '14px',
        padding: '8px',
    }),
};