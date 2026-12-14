import { useRef, type FormEvent } from "react";
import axios from "axios";
import { Form, Button, Container, Row, Col } from 'react-bootstrap';
import './AddUse.css'
import { useAuth } from '../auth/AuthContext.tsx';
import Navigation from './Navigation.tsx'


export default function AddArticle() {
  const formRef = useRef<HTMLFormElement>(null);
  const { accessToken } = useAuth();
 

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formRef.current) return;

    const formData = new FormData(formRef.current);

    try {
      if (!accessToken) {
        throw new Error("You must log in before adding an article.");
      }

      const response = await axios.post(
        "http://localhost:5000/api/article",
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      console.log("Added article", response.data);
      window.alert('article added')
    } catch (error) {
      console.error("Article creation failed:", error);
    }
  }

  return (
    <>
     <Navigation/>
    <form ref={formRef} onSubmit={onSubmit}>
        <label>
            Name:
            <input type="text" name="title" />
        </label>
        <br />
        <label>
            body:
            <textarea name="body" />
        </label>
        <br />
       

      <Button className="addarticle" type="submit">Add Article</Button>
    </form></>
 
 
    
  );
}
