let Category = require("../models/categoryModel")

let createCategoryController = async (req,res) => {
    let {catname,owner} = req.body

    let cat = new Category({
        catname: catname,
        owner: owner
    })

    cat.save()

    res.status(201).json({
        success: true,
        message: "Category Created"
    })

}

module.exports = createCategoryController