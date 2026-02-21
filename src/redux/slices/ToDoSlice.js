import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "axios";

export const getTodos = createAsyncThunk(
    'ToDoReducer/getTodos',
    async (_, thunkAPI) => {
        try {
            const res = await axios.get("https://todo-json-server-h9fw.onrender.com/todos  ")
            return res.data
        } catch (error) {
            return thunkAPI.rejectWithValue(error.message)
        }
    }
)

export const addToDo = createAsyncThunk(
    "ToDoReducer/addToDo",
    async (data, thunkAPI) => {
        try {
            const res = await axios.post("https://todo-json-server-h9fw.onrender.com/todos", data)
            return res.data
        } catch (e) {
            return thunkAPI.rejectWithValue(e.message)
        }
    }
)


export const deleteToDo = createAsyncThunk(
    "ToDoReducer/deleteToDo",
    async (id, thunkAPI) => {
        try {
            const res = await axios.delete(`https://todo-json-server-h9fw.onrender.com/todos/${id}`)
            return res.data
        } catch (e) {
            return thunkAPI.rejectWithValue(e.message)
        }
    }
)


export const saveList = createAsyncThunk(
    "ToDoReducer/saveList",
    async (list, thunkAPI) => {
        try {
            const res = await axios.patch(`https://todo-json-server-h9fw.onrender.com/todos/${list.id}`, list)
            return res.data
        } catch (e) {
            return thunkAPI.rejectWithValue(e.message)
        }
    })

export const ToDoSlice = createSlice({
    name: "toDoList",
    initialState: {
        toDoList: [],
        error: "",
        loading: false
    },
    extraReducers: (builder) => {
        builder
            .addCase(getTodos.pending, (state) => {
                state.loading = true;
                state.error = ""
            })
            .addCase(getTodos.fulfilled, (state, action) => {
                state.loading = false;
                state.error = "";
                state.toDoList = action.payload;
            })
            .addCase(getTodos.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addToDo.pending, (state) => {
                state.loading = true;
                state.error = ""
            })
            .addCase(addToDo.fulfilled, (state, action) => {
                state.loading = false;
                state.error = "";
                state.toDoList = [...state.toDoList, action.payload]
            })
            .addCase(addToDo.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteToDo.pending, (state) => {
                state.loading = true;
                state.error = ""
            })
            .addCase(deleteToDo.fulfilled, (state, action) => {
                state.loading = false;
                state.error = "";
                state.toDoList = state.toDoList.filter(list => list.id !== action.payload.id)
            })
            .addCase(deleteToDo.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(saveList.pending, (state) => {
                state.loading = true;
                state.error = ""
            })
            .addCase(saveList.fulfilled, (state, action) => {
                state.loading = false;
                state.error = "";
                state.toDoList = state.toDoList.map(list => list.id === action.payload.id ? action.payload : list)
            })

    }
})

export default ToDoSlice.reducer