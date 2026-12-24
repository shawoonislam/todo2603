let Todo = require("../models/todoModel")
const { readSheet } = require("read-excel-file/node")

const schema = {
    "task": {
        prop: "task",
        type: String
    },

    "description": {
        prop: "description",
        type: String
    },

    "priority": {
        prop: "priority",
        type: String
    },

    "date": {
        prop: "date",
        type: Date
    },

    "checklist": {
        prop: "checklist",
        type: String,
        parse(value) {
            return JSON.parse(value);
        }
    },

    "category": {
        prop: "category",
        type: String
    },

    "owner": {
        prop: "owner",
        type: String
    },

    "image": {
        prop: "image",
        type: String
    }
};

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


let searchController = async (req,res) => {
    const { search } = req.query;

    if(!search)
    {
        return
    }
    let data = await Todo.find({
        // owner: req.body.owner,
        $or: [
            {
                task: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                description: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                description: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                "checkList.subTask": {
                    $regex: search,
                    $options: "i"
                }
            },
            
        ]
    })

    res.status(200).json({
        data: data
    })

}

let bulkuploadController = async (req,res)=>{

    const { objects  } = await readSheet(req.file.path, { schema })


    const todos = objects.map(item => ({
            task: item.task.prop,
            description: item.description.prop,
            priority: item.priority.prop,
            date: item.date.prop,
            checkList: JSON.parse(item.checklist.prop),
        })
    );
    await Todo.insertMany(todos)
}

module.exports = {createTodoController,getAllTodo,deleteTodo,updateTodo,allLowTodo,searchController,bulkuploadController}