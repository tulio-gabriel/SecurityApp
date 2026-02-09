import express from 'express';
import {rateLimit} from 'express-rate-limit';
import { User } from './db/User.js';
import cors from 'cors';
import bcrypt from 'bcrypt';
import helmet from 'helmet';
import validator from 'validator';
import dotenv from 'dotenv';
import authenticateToken from './midleware/Auth.js';
const app = express();
dotenv.config();
const port = process.env.PORT;
const auth = authenticateToken;

app.use(express.json());

app.use(cors({
  origin: process.env.FRONTEND_URL, 
  methods: ['GET', 'POST', 'PUT', 'DELETE'], 
  allowedHeaders: ['Content-Type', 'Authorization'] ,
  credentials: true
}));

app.use(helmet());

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 100, 
	standardHeaders: 'draft-8',
	legacyHeaders: false, 
	ipv6Subnet: 56, 
})

app.post('/create',limiter, auth,async (req,res)=>{
	  const data = req.body;
	  if (!validator.isEmail(data.email)) {
		return res.status(400).json({error: 'Invalid email format'});
	  }
	  data.password = await bcrypt.hash(data.password, 10);
	  const newUser = await User.create(data);
	  return res.status(201).json(newUser);
})

app.get('/read',limiter, auth, async(req, res) => {
	 const users = await User.findAll();
	 return res.status(200).json(users);
})

app.put('/update/:id', limiter, auth, async(req, res) => {
	 const { id } = req.params;
	 if(!validator.isInt(id) || parseInt(id) <= 0) {
		return res.status(400).json({error: 'Invalid ID format'});
	 }
	 const data = req.body;
	 if(data===undefined || Object.keys(data).length === 0) {
		return res.status(400).json({error: 'No data provided for update'});
	 }
	 await User.update(data, { where: { id } });
	 const updatedUser = await User.findByPk(id);
	 return res.status(200).json(updatedUser);
});

app.delete('/delete/:id', limiter, auth,async(req,res)=>{
	const {id} = req.params;
	 if(!validator.isInt(id) || parseInt(id) <= 0) {
		return res.status(400).json({error: 'Invalid ID format'});
	 }
	  if(data===undefined || Object.keys(data).length === 0) {
		return res.status(400).json({error: 'No data provided for update'});
	 }
	await User.destroy({where:{id}});
	return res.status(204).send();
}
)

app.listen(port,()=>{
	  console.log(`Server running at http://localhost:${port}/`);
})