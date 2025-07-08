"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

function SpecificationEditor({ specifications, onChange }) {
    const idCounter = useRef(0);
    const [specs, setSpecs] = useState([]);
    const [expandedGroups, setExpandedGroups] = useState(new Set());
    const lastOutputRef = useRef("");
    const lastParsedRef = useRef("");

    const generateId = useCallback(() => {
        idCounter.current += 1;
        return `spec-${idCounter.current}`;
    }, []);

    useEffect(() => {
        if (specifications === lastOutputRef.current) return;
        if (specifications === lastParsedRef.current) return;

        try {
            lastParsedRef.current = specifications;
            const parsed = specifications ? JSON.parse(specifications) : {};
            const specList = convertJsonToSpecs(parsed);
            setSpecs(specList);
        } catch (err) {
            console.error("Error parsing specifications:", err);
            setSpecs([]);
        }
    }, [specifications]);

    const convertJsonToSpecs = useCallback((json, parentKey = "") => {
        const result = [];
        Object.entries(json).forEach(([key, value]) => {
            if (typeof value === "object" && value !== null && !Array.isArray(value)) {
                result.push({
                    id: generateId(),
                    type: "group",
                    key,
                    children: convertJsonToSpecs(value, key),
                });
            } else {
                let dataType = "text";
                if (typeof value === "number") {
                    dataType = "number";
                } else if (Array.isArray(value)) {
                    dataType = "list";
                    value = value.join(", ");
                }

                result.push({
                    id: generateId(),
                    type: "field",
                    key,
                    value: value?.toString() || "",
                    dataType,
                });
            }
        });
        return result;
    }, [generateId]);

    const convertSpecsToJson = useCallback((specsList) => {
        const result = {};
        specsList.forEach((spec) => {
            if (spec.type === "group") {
                const groupData = convertSpecsToJson(spec.children);
                if (Object.keys(groupData).length > 0) result[spec.key] = groupData;
            } else if (spec.key && spec.key.trim()) {
                let value = spec.value;
                if (spec.dataType === "number" && value !== "" && !isNaN(value)) {
                    value = Number(value);
                } else if (spec.dataType === "list" && typeof value === "string") {
                    value = value
                        .split(",")
                        .map(item => item.trim())
                        .filter(item => item.length > 0);
                }
                result[spec.key] = value;
            }
        });
        return result;
    }, []);

    const updateSpecs = useCallback((newSpecs) => {
        setSpecs(newSpecs);

        const jsonData = convertSpecsToJson(newSpecs);
        const jsonString = Object.keys(jsonData).length > 0 ? JSON.stringify(jsonData) : "";
        lastOutputRef.current = jsonString;

        setTimeout(() => {
            onChange(jsonString);
        }, 0);
    }, [onChange, convertSpecsToJson]);

    const addField = useCallback((parentIndex = null) => {
        const newField = {
            id: generateId(),
            type: "field",
            key: "",
            value: "",
            dataType: "text",
        };

        const newSpecs = parentIndex === null
            ? [...specs, newField]
            : specs.map((item, idx) =>
                idx === parentIndex
                    ? {...item, children: [...(item.children || []), newField]}
                    : item
            );

        updateSpecs(newSpecs);
    }, [generateId, specs, updateSpecs]);

    const addGroup = useCallback(() => {
        const groupId = generateId();
        const newGroup = {
            id: groupId,
            type: "group",
            key: "",
            children: [ {
                id: generateId(),
                type: "field",
                key: "",
                value: "",
                dataType: "text",
            }],
        };

        setExpandedGroups(prev => new Set(prev).add(groupId));
        const newSpecs = [...specs, newGroup];
        updateSpecs(newSpecs);
    }, [generateId, specs, updateSpecs]);

    const removeSpec = useCallback((index, parentIndex = null) => {
        const newSpecs = parentIndex === null
            ? specs.filter((_, idx) => idx !== index)
            : specs.map((item, idx) => {
                if (idx !== parentIndex) return item;
                const updatedChildren = item.children.filter((_, childIdx) => childIdx !== index);
                return {...item, children: updatedChildren};
            });

        updateSpecs(newSpecs);
    }, [specs, updateSpecs]);

    const updateSpec = useCallback((index, field, value, parentIndex = null) => {
        const newSpecs = specs.map((item, idx) => {
            if (parentIndex !== null) {
                if (idx !== parentIndex) return item;
                return {
                    ...item,
                    children: item.children.map((child, childIdx) =>
                        childIdx === index ? {...child, [field]: value} : child
                    )
                };
            }
            return idx === index ? {...item, [field]: value} : item;
        });

        updateSpecs(newSpecs);
    }, [specs, updateSpecs]);

    const toggleGroup = useCallback((groupId) => {
        setExpandedGroups(prev => {
            const newSet = new Set(prev);
            newSet.has(groupId) ? newSet.delete(groupId) : newSet.add(groupId);
            return newSet;
        });
    }, []);

    const renderSpecField = (spec, index, parentIndex = null) => (
        <div key={spec.id} className="flex items-center gap-2 p-3 border rounded-lg bg-white">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                    type="text"
                    placeholder="Property name"
                    value={spec.key}
                    onChange={e => updateSpec(index, "key", e.target.value, parentIndex)}
                    className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                />
                {spec.dataType === "list" ? (
                    <textarea
                        placeholder="Comma-separated list (e.g. item1, item2)"
                        value={spec.value}
                        onChange={e => updateSpec(index, "value", e.target.value, parentIndex)}
                        className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                        rows={2}
                    />
                ) : (
                    <input
                        type={spec.dataType === "number" ? "number" : "text"}
                        placeholder="Value"
                        value={spec.value}
                        onChange={e => updateSpec(index, "value", e.target.value, parentIndex)}
                        className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                )}
                <select
                    value={spec.dataType}
                    onChange={e => updateSpec(index, "dataType", e.target.value, parentIndex)}
                    className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="list">List</option>
                </select>
            </div>
            <button
                type="button"
                onClick={() => removeSpec(index, parentIndex)}
                className="p-2 hover:bg-red-50 rounded-full text-red-500"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    );

    const renderSpecGroup = (group, index) => (
        <div key={group.id} className="border rounded-lg bg-gray-50">
            <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                    >
                        {expandedGroups.has(group.id)
                            ? <ChevronDown className="h-4 w-4" />
                            : <ChevronRight className="h-4 w-4" />
                        }
                    </button>
                    <input
                        type="text"
                        placeholder="Group name"
                        value={group.key}
                        onChange={e => updateSpec(index, "key", e.target.value)}
                        className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <button
                    type="button"
                    onClick={() => removeSpec(index)}
                    className="p-2 hover:bg-red-50 rounded-full text-red-500"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
            {expandedGroups.has(group.id) && (
                <div className="p-3 space-y-3 bg-white">
                    {group.children.map((child, childIndex) =>
                        renderSpecField(child, childIndex, index)
                    )}
                    <button
                        type="button"
                        onClick={() => addField(index)}
                        className="w-full py-2 border border-dashed rounded-md hover:bg-gray-50 flex items-center justify-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Property to {group.key || "Group"}
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b">
                <h3 className="text-sm font-medium">Product Specifications</h3>
                <div className="flex flex-wrap gap-2 mt-4">
                    <button
                        type="button"
                        onClick={() => addField()}
                        className="px-3 py-2 border rounded-md hover:bg-gray-50 flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Property
                    </button>
                    <button
                        type="button"
                        onClick={addGroup}
                        className="px-3 py-2 border rounded-md hover:bg-gray-50 flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Group
                    </button>
                    <button
                        type="button"
                        onClick={() => updateSpecs([])}
                        className="px-3 py-2 border rounded-md hover:bg-gray-50"
                    >
                        Clear All
                    </button>
                </div>
            </div>
            <div className="p-6 space-y-4">
                {specs.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No specifications added yet.</p>
                        <p className="text-sm">Add properties or groups to get started</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {specs.map((spec, index) => {
                            if (spec.type === "group") {
                                return renderSpecGroup(spec, index);
                            } else {
                                return renderSpecField(spec, index);
                            }
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SpecificationEditor;
