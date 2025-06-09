"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react"

function SpecificationEditor({ specifications, onChange }) {
    const idCounter = useRef(0)
    const [specs, setSpecs] = useState([])
    const [expandedGroups, setExpandedGroups] = useState(new Set())
    const lastSpecifications = useRef(specifications)

    // Update specs when specifications prop changes
    useEffect(() => {
        if (specifications !== lastSpecifications.current) {
            console.log("specifications", specifications)
            try {
                if (specifications) {
                    const parsed = JSON.parse(specifications)
                    const converted = convertJsonToSpecs(parsed)
                    setSpecs(converted)
                    console.log("specs : ", specs)
                } else {
                    setSpecs([])
                    console.log("no valid specs")
                }
            } catch {
                setSpecs([])
                console.log("no valid specs")
            }
            lastSpecifications.current = specifications
        }
    }, [specifications])

    const generateId = () => {
        idCounter.current += 1
        return `spec-${idCounter.current}`
    }

    const convertJsonToSpecs = (json, parentKey = "") => {
        const result = []

        console.log("json : ", json)
        Object.entries(json).forEach(([key, value]) => {
            const fullKey = parentKey ? `${parentKey}.${key}` : key

            if (typeof value === "object" && value !== null && !Array.isArray(value)) {
                result.push({
                    id: generateId(),
                    type: "group",
                    key: key,
                    fullKey: fullKey,
                    children: convertJsonToSpecs(value, fullKey),
                })
            } else {
                result.push({
                    id: generateId(),
                    type: "field",
                    key: key,
                    value: value?.toString() || "",
                    fullKey: fullKey,
                    dataType: typeof value === "number" ? "number" : "text",
                })
            }
        })

        return result
    }

    const convertSpecsToJson = (specsList) => {
        const result = {}

        console.log("specsList : ", specsList)
        specsList.forEach((spec) => {
            if (spec.type === "group") {
                const groupData = convertSpecsToJson(spec.children)
                if (Object.keys(groupData).length > 0) {
                    result[spec.key] = groupData
                }
            } else if (spec.type === "field" && spec.key) {
                let value = spec.value || ""
                if (spec.dataType === "number" && !isNaN(value) && value !== "") {
                    value = Number(value)
                }
                result[spec.key] = value
            }
        })

        return result
    }

    const updateSpecs = (newSpecs) => {
        setSpecs(newSpecs)
        const jsonData = convertSpecsToJson(newSpecs)
        onChange(Object.keys(jsonData).length > 0 ? JSON.stringify(jsonData) : "")
    }


    const addField = (parentSpecs = specs, parentIndex = null) => {
        const newField = {
            id: generateId(),
            type: "field",
            key: "",
            value: "",
            dataType: "text",
        }

        if (parentIndex !== null) {
            const newSpecs = [...specs]
            newSpecs[parentIndex] = {
                ...newSpecs[parentIndex],
                children: [...newSpecs[parentIndex].children, newField]
            }
            updateSpecs(newSpecs)
        } else {
            updateSpecs([...specs, newField])
        }
    }

    const addGroup = () => {
        const groupId = generateId()
        const newGroup = {
            id: groupId,
            type: "group",
            key: "",
            children: [{
                id: generateId(),
                type: "field",
                key: "",
                value: "",
                dataType: "text",
            }],
        }

        const newExpanded = new Set(expandedGroups)
        newExpanded.add(groupId)
        setExpandedGroups(newExpanded)

        updateSpecs([...specs, newGroup])
    }

    const removeSpec = (indexToRemove, parentIndex = null) => {
        if (parentIndex !== null) {
            const newSpecs = [...specs]
            const updatedChildren = [...newSpecs[parentIndex].children]
            updatedChildren.splice(indexToRemove, 1)

            newSpecs[parentIndex] = {
                ...newSpecs[parentIndex],
                children: updatedChildren
            }
            updateSpecs(newSpecs)
        } else {
            const newSpecs = [...specs]
            newSpecs.splice(indexToRemove, 1)
            updateSpecs(newSpecs)
        }
    }

    const updateSpec = (index, field, value, parentIndex = null) => {
        const newSpecs = [...specs]

        if (parentIndex !== null) {
            const updatedChildren = [...newSpecs[parentIndex].children]
            updatedChildren[index] = {
                ...updatedChildren[index],
                [field]: value
            }
            newSpecs[parentIndex] = {
                ...newSpecs[parentIndex],
                children: updatedChildren
            }
        } else {
            newSpecs[index] = {
                ...newSpecs[index],
                [field]: value
            }
        }

        updateSpecs(newSpecs)
    }

    const toggleGroup = (groupId) => {
        setExpandedGroups(prev => {
            const newExpanded = new Set(prev)
            if (newExpanded.has(groupId)) {
                newExpanded.delete(groupId)
            } else {
                newExpanded.add(groupId)
            }
            return newExpanded
        })
    }

    const renderSpecField = (spec, index, parentIndex = null) => (
        <div key={spec.id} className="flex items-center gap-2 p-3 border rounded-lg bg-white">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                    type="text"
                    placeholder="Property name (e.g., PipeDiameter)"
                    value={spec.key}
                    onChange={(e) => updateSpec(index, "key", e.target.value, parentIndex)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                    type="text"
                    placeholder="Value (e.g., 1¼ Inch)"
                    value={spec.value}
                    onChange={(e) => updateSpec(index, "value", e.target.value, parentIndex)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />

            </div>
            <button
                type="button"
                onClick={() => removeSpec(index, parentIndex)}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    )

    const renderSpecGroup = (group, index) => (
        <div key={group.id} className="border rounded-lg">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-t-lg">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                        {expandedGroups.has(group.id) ? (
                            <ChevronDown className="h-4 w-4" />
                        ) : (
                            <ChevronRight className="h-4 w-4" />
                        )}
                    </button>
                    <input
                        type="text"
                        placeholder="Group name (e.g., TotalHead)"
                        value={group.key}
                        onChange={(e) => updateSpec(index, "key", e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-w-xs"
                    />
                </div>
                <button
                    type="button"
                    onClick={() => removeSpec(index)}
                    className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
            {expandedGroups.has(group.id) && (
                <div className="p-3 space-y-2">
                    {group.children.map((child, childIndex) =>
                        renderSpecField(child, childIndex, index)
                    )}
                    <button
                        type="button"
                        onClick={() => addField(group.children, index)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Property to {group.key || "Group"}
                    </button>
                </div>
            )}
        </div>
    )

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-900">Product Specifications</h3>
                <div className="flex gap-2 flex-wrap mt-4">
                    <button
                        type="button"
                        onClick={() => addField()}
                        className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Property
                    </button>
                    <button
                        type="button"
                        onClick={addGroup}
                        className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Group
                    </button>
                    <button
                        type="button"
                        onClick={() => updateSpecs([])}
                        className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    >
                        Clear All
                    </button>
                </div>
            </div>
            <div className="p-6 space-y-4">
                {specs.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No specifications added yet.</p>
                        <p className="text-sm">Click "Add Property" to start adding product specifications.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {specs.map((spec, index) =>
                            spec.type === "group"
                                ? renderSpecGroup(spec, index)
                                : renderSpecField(spec, index)
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default SpecificationEditor;