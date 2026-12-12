import { useRef, type FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { Form, Button, Container, Row, Col } from 'react-bootstrap';
import './AddUse.css'



export default function AddUser() {
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formRef.current) return;

    const formData = new FormData(formRef.current);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/register",
        formData,
      );

      console.log("Photo uploaded:", response.data);
    } catch (error) {
      console.error("Photo upload failed:", error);
    }
  }

  return (
    
    <>
    
    <form ref={formRef} onSubmit={onSubmit}>
        <label>
            Name:
            <input required type="text" name="username" />
        </label>
        <br />
        <label>
            email:
            <input required type="email" name="email" />
        </label>
        <br />
        <label>
            password:
            <input required type="password" name="password" />
        </label>
        <br />
      <label>
        Picture:
        <input
          name="picture"
          type="file"
          accept="image/jpeg,image/png"
          required
        />
      </label>

      <Button  type="submit">Add User</Button>
    </form>
    <Button className="back" onClick={ ()=> {navigate('/login')}}>back</Button></>
    
  );
}
