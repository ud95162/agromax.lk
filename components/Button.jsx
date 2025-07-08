import React from 'react';

function Button({text, onClick}) {
    return (
        <div
            className={`w-fit h-fit roboto-text text-[16px] text-white bg-[#097E41] py-[11.5px] px-[45px] rounded-[6px] hover:text-black hover:bg-[#049047] transition-colors duration-300 cursor-pointer`}
            onClick={onClick}
        >
            {text}
        </div>
    );
}

export default Button;