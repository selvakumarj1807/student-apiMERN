// src/components/StudentsTable.jsx
import React from 'react';
import { Table, Button } from 'react-bootstrap';

export default function StudentsTable({ students, onView, onEdit, onDelete }) {
    return (
        <div className="table-responsive">
            <Table bordered hover className="mb-0">
                <thead className="table-light">
                    <tr>
                        <th style={{ width: '65px' }}>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th style={{ width: '90px' }}>Age</th>
                        <th style={{ width: '150px' }}>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {students.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="text-center py-3">No records found</td>
                        </tr>
                    ) : students.map(s => (
                        <tr key={s.id}>
                            <td>{s.id}</td>
                            <td>{s.name}</td>
                            <td>{s.email}</td>
                            <td>{s.age}</td>
                            <td>
                                <Button size="sm" variant="primary" className="me-2" onClick={() => onView(s.id)}>View</Button>
                                <Button size="sm" variant="warning" className="me-2" onClick={() => onEdit(s.id)}>Edit</Button>
                                <Button size="sm" variant="danger" onClick={() => onDelete(s.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
}
