import { Fragment } from "react";

const SpecificationTable = ({ specifications }) => {
    let parsedSpecifications = {};

    try {
        const cleanedSpecStr = specifications.replace(/\\t/g, '');
        parsedSpecifications = JSON.parse(cleanedSpecStr);
        console.log("Parsed specifications:", parsedSpecifications);
    } catch (error) {
        console.error("Failed to parse specifications:", error);
    }

    return (
        <div className="mt-10 w-full overflow-x-auto px-4 sm:px-6 lg:px-8">
            <div className="uppercase font-semibold text-[18px] sm:text-[20px] tracking-wider mb-4">
                Specifications
            </div>
            <div className="poppins-text text-[14px] sm:text-[16px] tracking-wide text-black min-w-[320px]">
                {Object.entries(parsedSpecifications).map(([key, value], keyIndex) => (
                    <div key={key} className="mb-3">
                        {typeof value === 'object' && !Array.isArray(value) ? (
                            <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr]">
                                {/* Main key cell */}
                                <div
                                    className="uppercase flex items-center py-2 border-b border-gray-300 sm:border-none"
                                    style={{
                                        gridRow: `1 / span ${Object.keys(value).length}`,
                                        gridColumn: '1'
                                    }}
                                >
                                    {key}
                                </div>

                                {/* Subkey-value pairs */}
                                {Object.entries(value).map(([subKey, subValue], subIndex, array) => {
                                    const isLast = subIndex === array.length - 1;
                                    const borderClass = isLast ? '' : 'border-b border-gray-300';

                                    return (
                                        <Fragment key={subKey}>
                                            <div
                                                className={`py-2 text-center sm:text-left ${borderClass}`}
                                                style={{
                                                    gridRow: `${subIndex + 1}`,
                                                    gridColumn: '2'
                                                }}
                                            >
                                                {subKey}
                                            </div>
                                            <div
                                                className={`py-2 text-right ${borderClass}`}
                                                style={{
                                                    gridRow: `${subIndex + 1}`,
                                                    gridColumn: '3'
                                                }}
                                            >
                                                {subValue}
                                            </div>
                                        </Fragment>
                                    );
                                })}
                            </div>
                        ) : Array.isArray(value) ? (
                            <div className='mt-[40px]'>
                                <div className="uppercase font-semibold text-[18px] sm:text-[20px] tracking-wider mb-2">
                                    {key}
                                </div>
                                <ul className="poppins-text text-[14px] sm:text-[16px] tracking-wide text-black list-disc pl-6">
                                    {value.map((item, index) => (
                                        <li key={index} className="py-1">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                        ) : (
                            <div className="grid grid-cols-[1fr_3fr] gap-x-6 py-2">
                                <div className="uppercase flex items-center">{key}</div>
                                <div className="flex items-center justify-end text-right">
                                    {value}
                                </div>
                            </div>

                        )}

                        {/* Divider - only for non-array items */}
                        {keyIndex < Object.keys(parsedSpecifications).length - 1 && !Array.isArray(value) && (
                            <div className="border-b border-gray-300 mt-3"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SpecificationTable;
