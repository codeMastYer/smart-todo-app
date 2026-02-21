import {configureStore} from "@reduxjs/toolkit";
import ToDoReducer from "./slices/ToDoSlice";

const store = configureStore({
    reducer: {
        ToDoReducer
    }
})

export default store