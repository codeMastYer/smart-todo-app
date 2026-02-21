import React, {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {
    addToDo,
    deleteToDo,
    getTodos,
    saveList,
} from "../redux/slices/ToDoSlice.js";

import {DndContext, closestCenter} from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";

function SortableItem({id, children}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({id});

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes}>
            {children(listeners)}
        </div>
    );
}

function ToDo() {
    const [input, setInput] = useState("");
    const [search, setSearch] = useState("");
    const [editId, setEditId] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    const [localTodos, setLocalTodos] = useState([]);
    const [filter, setFilter] = useState("all");

    const {toDoList} = useSelector((state) => state.ToDoReducer);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getTodos());
    }, [dispatch]);

    useEffect(() => {
        const sorted = [...toDoList].sort(
            (a, b) => (a.order ?? 0) - (b.order ?? 0)
        );
        setLocalTodos(sorted);
    }, [toDoList]);

    const isDuplicate = () =>
        localTodos.find(
            (el) =>
                el.title.toLowerCase() === input.toLowerCase() &&
                el.id !== editId
        );

    const handleSubmit = () => {
        if (!input.trim()) {
            setErrorMsg("✍️ Please enter a task first");
            setTimeout(() => setErrorMsg(""), 2500);
            return;
        }

        if (isDuplicate()) {
            setErrorMsg("💜 This task is already on your list");
            setTimeout(() => setErrorMsg(""), 2500);
            return;
        }

        if (!editId) {
            dispatch(
                addToDo({
                    title: input,
                    status: "todo",
                    order: localTodos.length,
                })
            );
        } else {
            dispatch(saveList({id: editId, title: input}));
            setEditId(null);
        }

        setInput("");
    };

    const filteredTodos = localTodos
        .filter((list) =>
            list.title.toLowerCase().includes(search.toLowerCase())
        )
        .filter((list) => {
            if (filter === "all") return true;
            if (filter === "todo") return list.status === "todo";
            if (filter === "done") return list.status === "done";
        });

    const handleDragEnd = async (event) => {
        const {active, over} = event;
        if (!over || active.id === over.id) return;

        const oldIndex = localTodos.findIndex(i => i.id === active.id);
        const newIndex = localTodos.findIndex(i => i.id === over.id);

        const newOrder = arrayMove(localTodos, oldIndex, newIndex);

        setLocalTodos(newOrder);

        await Promise.all(
            newOrder.map((item, index) =>
                dispatch(
                    saveList({
                        id: item.id,
                        order: index,
                    })
                )
            )
        );
    };
    return (
        <div
            className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#312e81] flex items-center justify-center px-3 sm:px-4">
            <div
                className="w-full max-w-xl max-h-[90vh] bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl sm:rounded-[30px] shadow-[0_0_60px_rgba(139,92,246,0.3)] p-4 sm:p-6 md:p-8 flex flex-col">

                <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-white mb-4 text-center">
                    ✨ My To-Do List
                </h1>

                {errorMsg && (
                    <div
                        className="mb-4 px-4 py-2 rounded-xl bg-white/10 border border-pink-400/40 text-pink-300 text-xs sm:text-sm text-center">
                        {errorMsg}
                    </div>
                )}
                <div className="flex justify-center gap-3 mb-4">
                    {["all", "todo", "done"].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilter(type)}
                            className={`px-4 py-1.5 rounded-full text-sm capitalize transition
                ${
                                filter === type
                                    ? "bg-cyan-500 text-white"
                                    : "bg-white/10 text-white/60 hover:bg-white/20"
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>

                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tasks..."
                    className="mb-4 rounded-xl bg-white/5 text-white border border-white/15 px-4 py-2 text-sm focus:ring-1 focus:ring-cyan-400"
                />


                <div className="flex flex-col min-[400px]:flex-row gap-3 mb-6">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyUp={(e) => e.key === "Enter" && handleSubmit()}
                        placeholder="Add a new task..."
                        className={`flex-1 rounded-xl bg-white/10 text-white px-4 py-3 border ${
                            editId
                                ? "border-cyan-400 ring-2 ring-cyan-400/40"
                                : "border-white/20"
                        }`}
                    />

                    <button
                        onClick={handleSubmit}
                        className="w-full min-[400px]:w-auto sm:min-w-[140px] rounded-xl px-6 py-3 text-white bg-gradient-to-br from-white/15 via-white/10 to-white/5 border border-white/20"
                    >
                        {editId ? "💾 Save" : "Add"}
                    </button>
                </div>
                <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext
                        items={filteredTodos.map((i) => i.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {filteredTodos.length === 0 && search && (
                            <div className="text-center mt-6 text-white/40 text-sm">
                                🔍 Nothing matches your search
                            </div>
                        )}
                        {localTodos.length > 0 && (
                            <div className="mb-3 text-center text-sm text-white/60">
                                {
                                    localTodos.filter(t => t.status === "done").length
                                }{" "}
                                of {localTodos.length} tasks completed
                            </div>
                        )}
                        {localTodos.length === 0 && (
                            <div className="text-center mt-10 text-white/40">
                                <p className="text-lg">✨ You have no tasks yet</p>
                                <p className="text-sm mt-2">Add something to get started</p>
                            </div>
                        )}

                        <div className="flex-1 overflow-y-auto space-y-3 pr-1" style={{scrollbarWidth: "none"}}>
                            {filteredTodos.map((list) => (
                                <SortableItem key={list.id} id={list.id}>
                                    {(listeners) => (
                                        <div
                                            className="group flex items-center gap-3
bg-white/10 border border-white/10
px-4 py-3 rounded-xl
transition
sm:hover:bg-white/20
sm:scale-90 sm:hover:scale-100"
                                        >

                                            <span
                                                {...listeners}
                                                className="cursor-grab text-white/40 select-none"
                                            > ⋮⋮ </span>
                                            <input
                                                type="checkbox"
                                                checked={list.status === "done"}
                                                onChange={() => {
                                                    dispatch(
                                                        saveList({
                                                            id: list.id,
                                                            status: list.status === "done" ? "todo" : "done",
                                                        })
                                                    );
                                                    setInput("");
                                                    setEditId(null);
                                                }}
                                                className="accent-cyan-400"
                                            />

                                            <p
                                                className={`flex-1 min-w-0 truncate ${
                                                    list.status === "done"
                                                        ? "line-through text-white/40"
                                                        : "text-white"
                                                }`}
                                            >
                                                {list.title}
                                            </p>
                                            <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                                            <button
                                                type="button"
                                                disabled={list.status === "done"}
                                                onClick={(e) => {
                                                    e.stopPropagation();

                                                    if (list.status === "done") {
                                                        setErrorMsg("✅ Completed tasks cannot be edited");
                                                        setTimeout(() => setErrorMsg(""), 2500);
                                                        return;
                                                    }

                                                    setInput(list.title);
                                                    setEditId(list.id);
                                                }}
                                                className={`text-white/60 transition
        ${
                                                    list.status === "done"
                                                        ? "opacity-30 cursor-not-allowed"
                                                        : "hover:text-cyan-400"
                                                }`}
                                            >
                                                ✏️
                                            </button>

                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    dispatch(deleteToDo(list.id));
                                                }}
                                                className="text-white/60 hover:text-pink-400"
                                            >
                                                🗑️
                                            </button>
                                            </div>
                                        </div>
                                    )}
                                </SortableItem>
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            </div>
        </div>
    );
}

export default ToDo;