import {Fragment} from "react";

const SpecificationTable = ({ specifications }) => {
    // Clean and parse the string into a JSON object
    let parsedSpecifications = {};

    try {
        // Remove tab characters (\\t) and parse the JSON string
        const cleanedSpecStr = specifications.replace(/\\t/g, '');
        parsedSpecifications = JSON.parse(cleanedSpecStr);
        console.log("Parsed specifications:", parsedSpecifications);
    } catch (error) {
        console.error("Failed to parse specifications:", error);
    }

    return (
        <div className="mt-10 w-[825px]">
            <div className="uppercase font-semibold text-[18px] tracking-wider ml-[64px] mb-4">
                Specifications
            </div>
            <div className="ml-[64px] poppins-text text-[16px] tracking-wider text-black">
                {Object.entries(parsedSpecifications).map(([key, value], keyIndex) => (
                    <div key={key}>
                        {typeof value === 'object' ? (
                            <div className="grid " style={{gridTemplateColumns: '1fr 1fr 1fr'}}>
                                {/* Key column - spans all rows for this key */}
                                <div className=" uppercase flex items-center py-2"
                                     style={{
                                         gridRow: `1 / span ${Object.keys(value).length}`,
                                         gridColumn: '1'
                                     }}>
                                    {key}
                                </div>

                                {/* Subkey-value pairs */}
                                {Object.entries(value).map(([subKey, subValue], subIndex, array) => {
                                    const isLast = subIndex === array.length - 1;
                                    const borderClass = isLast ? '' : 'border-b border-gray-300';

                                    return (
                                        <Fragment key={subKey}>
                                            <div
                                                className={`flex items-center justify-center py-2 text-center ${borderClass}`}
                                                style={{
                                                    gridRow: `${subIndex + 1}`,
                                                    gridColumn: '2'
                                                }}
                                            >
                                                {subKey}
                                            </div>
                                            <div
                                                className={`flex items-center justify-end py-2 text-right ${borderClass}`}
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
                        ) : (
                            <div className="grid grid-cols-3 gap-x-8 py-2">
                                <div className="  uppercase  flex items-center">{key}</div>
                                <div></div>
                                <div className="flex items-center justify-end text-right"
                                >{value}</div>
                            </div>
                        )}
                        {/* Line between different keys (except last one) */}
                        {keyIndex < Object.keys(parsedSpecifications).length - 1 && (
                            <div className="border-b border-gray-400 my-3"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );

};

export default SpecificationTable;
