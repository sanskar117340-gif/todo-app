const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../model/user');

//signup
router.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required' });
        }
        const existingUser = await User.findOne({
            $or: [{ email: email.toLowerCase().trim() }, { username: username.trim() }]
        });
        if (existingUser) {
            return res.status(409).json({ message: 'Username or email is already registered' });
        }

        const user = await User.create({ username, email, password });
        const token = jwt.sign({
            id: user._id,
            email: user.email,
            username: user.username
        }, process.env.JWT_SECRET, { expiresIn: '1h' });

        return res.status(201).json({
            message: 'User created successfully',
            token,
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
       if (error.code === 11000) {
            return res.status(409).json({ message: 'Username or email is already registered' });
       }
       return res.status(400).json({ message: error.message });
    }
});

//login
router.post('/login', async(req,res,next)=>{
    try{
        const{identifier, password}=req.body;
        const user=await User.findOne({
            $or:[{email: identifier}, {username: identifier}]
        });
        if(!user || !(await user.comparePassword(password))){
            return res.status(401).json({message:'Invalid Credential'});
        }

        const token=jwt.sign({
            id: user._id, email: user.email, username: user.username
        },process.env.JWT_SECRET, {expiresIn:'1h'});

        res.json({token});
    }
    catch(err){
        next(err);
    }
});

module.exports=router;