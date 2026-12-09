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

module.exports = {createTodoController}