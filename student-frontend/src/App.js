// src/App.js
import React, { useEffect, useState } from 'react';
import api from './api';
import StudentModal from './components/StudentModal';
import StudentsTable from './components/StudentsTable';
import { Container, Row, Col, Button, Pagination, Spinner } from 'react-bootstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

function App() {
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [modalShow, setModalShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewDetails, setViewDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchStudents(page); }, [page]);

  async function fetchStudents(p = 1) {
    setLoading(true);
    try {
      const res = await api.get(`/students?page=${p}&limit=${limit}`);
      setStudents(res.data.data || []);
      setPage(res.data.page || p);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
      MySwal.fire({ icon: 'error', title: 'Error', text: 'Failed to fetch students' });
    } finally { setLoading(false); }
  }

  function openCreate() {
    setEditing(null);
    setModalShow(true);
  }

  async function handleSave(payload) {
    try {
      if (editing) {
        // update
        await api.put(`/students/${editing.id}`, payload);
        MySwal.fire({ icon: 'success', title: 'Updated', toast: true, timer: 1500, position: 'top-end' });
      } else {
        // create
        await api.post('/students', payload);
        MySwal.fire({ icon: 'success', title: 'Created', toast: true, timer: 1500, position: 'top-end' });
      }
      setModalShow(false);
      fetchStudents(1); // refresh to first page after create/update
    } catch (err) {
      const msg = err?.response?.data?.error || 'Operation failed';
      MySwal.fire({ icon: 'error', title: 'Error', text: msg });
    }
  }

  async function handleView(id) {
    try {
      const res = await api.get(`/students/${id}`);
      setViewDetails(res.data.data);
      await MySwal.fire({
        title: `${res.data.data.name} — Marks`,
        html: `<p><strong>Email:</strong> ${res.data.data.email} <br/> <strong>Age:</strong> ${res.data.data.age}</p>
              <ul style="text-align:left;">${(res.data.data.marks || []).map(m => `<li>${m.subject}: ${m.mark}</li>`).join('')}</ul>`,
        showCloseButton: true
      });
    } catch (err) {
      MySwal.fire({ icon: 'error', title: 'Error', text: 'Failed to fetch details' });
    }
  }

  async function handleEdit(id) {
    try {
      const res = await api.get(`/students/${id}`);
      setEditing(res.data.data);
      setModalShow(true);
    } catch (err) {
      MySwal.fire({ icon: 'error', title: 'Error', text: 'Failed to fetch student' });
    }
  }

  async function handleDelete(id) {
    const result = await MySwal.fire({
      title: 'Are you sure?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/students/${id}`);
        MySwal.fire({ icon: 'success', title: 'Deleted', toast: true, timer: 1200, position: 'top-end' });
        fetchStudents(page);
      } catch (err) {
        MySwal.fire({ icon: 'error', title: 'Error', text: 'Delete failed' });
      }
    }
  }

  // pagination ui
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <Container className="py-4">
      <Row className="mb-3 align-items-center">
        <Col><h4 className="mb-0">All Members</h4></Col>
        <Col className="text-end">
          <Button variant="success" onClick={openCreate}>Add New Member</Button>
        </Col>
      </Row>

      <Row>
        <Col>
          {loading ? <div className="text-center my-5"><Spinner animation="border" /></div> :
            <StudentsTable students={students} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />}
        </Col>
      </Row>

      <Row className="mt-3">
        <Col>
          <Pagination>
            <Pagination.First onClick={() => setPage(1)} disabled={page===1}/>
            <Pagination.Prev onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}/>
            {pages.map(p => <Pagination.Item key={p} active={p===page} onClick={() => setPage(p)}>{p}</Pagination.Item>)}
            <Pagination.Next onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}/>
            <Pagination.Last onClick={() => setPage(totalPages)} disabled={page===totalPages}/>
          </Pagination>
        </Col>
      </Row>

      <StudentModal show={modalShow} onHide={() => setModalShow(false)} onSave={handleSave} initial={editing} />
    </Container>
  );
}

export default App;
