let Todo = require("../models/todoModel")

let createTodoController = async (req,res) => {
    let {task,description,priority,date,checkList,category,owner} = req.body

    console.log(req.file.path)

    let todo = new Todo({
        task:task,
        description:description,
        priority:priority,
        date:date,
        checkList:checkList,
        category: category,
        owner: owner,
        image: req.file.path
    })

    todo.save()

    res.status(201).json({
        success: true,
        message: "Todo Created"
    })

}

let getAllTodo = async (req,res) => {
    let data = await Todo.find({}).populate(["category","owner"])

    res.status(200).json({
        success: true,
        data: data
    })
}

let deleteTodo = async (req,res) => {
    let {id} = req.params

    let {isImageDelete} = req.body

    if(isImageDelete){
        let data = Todo.findByIdAndUpdate({_id: id},{
            image: ""
        },{
            new: true
        })
    }else{
        let data = Todo.deleteOne({_id: id})

        res.status(200).json({
            success: true,
            message: "Deleted"
        })
    }

    

}

let updateTodo = async (req,res) => {
    let {id} = req.params

    if(req.file.path){
        let data = Todo.findByIdAndUpdate({_id: id},{
            ...req.body,
            image: req.file.path
        },{
            new: true
        })
    }else{
        let data = Todo.findByIdAndUpdate({_id: id},req.body,{
            new: true
        })
    }

    

    res.status(200).json({
        success: true,
        message: "Deleted"
    })

}

let allLowTodo = async (req,res) => {
    let data = await Todo.find({priority: "low"})
    res.status(200).json({
        success: true,
        data: data
    })
}



module.exports = {createTodoController,getAllTodo,deleteTodo,updateTodo,allLowTodo}