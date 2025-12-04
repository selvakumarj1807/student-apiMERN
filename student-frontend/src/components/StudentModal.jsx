// src/components/StudentModal.jsx
import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, InputGroup } from 'react-bootstrap';

export default function StudentModal({ show, onHide, onSave, initial }) {
    const [form, setForm] = useState({ name: '', email: '', age: '', marks: [{ subject: '', mark: '' }] });

    useEffect(() => {
        if (initial) {
            // clone to avoid mutating parent state
            setForm({
                name: initial.name || '',
                email: initial.email || '',
                age: initial.age || '',
                marks: (initial.marks || []).map(m => ({ subject: m.subject, mark: m.mark })) || [{ subject: '', mark: '' }]
            });
        } else {
            setForm({ name: '', email: '', age: '', marks: [{ subject: '', mark: '' }] });
        }
    }, [initial, show]);

    const updateField = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
    const updateMark = (idx, key, value) => {
        const m = [...form.marks];
        m[idx] = { ...m[idx], [key]: value };
        setForm(prev => ({ ...prev, marks: m }));
    };
    const addMark = () => setForm(prev => ({ ...prev, marks: [...prev.marks, { subject: '', mark: '' }] }));
    const removeMark = (idx) => setForm(prev => ({ ...prev, marks: prev.marks.filter((_, i) => i !== idx) }));

    const handleSubmit = (e) => {
        e.preventDefault();
        // convert marks mark to number
        const payload = {
            name: form.name,
            email: form.email,
            age: Number(form.age),
            marks: form.marks
                .filter(m => m.subject && m.mark !== '')
                .map(m => ({ subject: m.subject, mark: Number(m.mark) }))
        };
        onSave(payload);
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>{initial ? 'Edit Student' : 'Add New Student'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-2">
                        <Form.Label>Name</Form.Label>
                        <Form.Control value={form.name} onChange={e => updateField('name', e.target.value)} required />
                    </Form.Group>
                    <Form.Group className="mb-2">
                        <Form.Label>Email</Form.Label>
                        <Form.Control type="email" value={form.email} onChange={e => updateField('email', e.target.value)} required />
                    </Form.Group>
                    <Form.Group className="mb-2">
                        <Form.Label>Age</Form.Label>
                        <Form.Control type="number" min="0" value={form.age} onChange={e => updateField('age', e.target.value)} required />
                    </Form.Group>

                    <hr />
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>Marks</strong>
                        <Button variant="outline-primary" size="sm" onClick={addMark}>+ Add Subject</Button>
                    </div>

                    {form.marks.map((m, idx) => (
                        <Row key={idx} className="g-2 align-items-center mb-2">
                            <Col xs={6}>
                                <Form.Control placeholder="Subject" value={m.subject} onChange={e => updateMark(idx, 'subject', e.target.value)} required />
                            </Col>
                            <Col xs={4}>
                                <InputGroup>
                                    <Form.Control placeholder="Mark" type="number" min="0" max="100" value={m.mark} onChange={e => updateMark(idx, 'mark', e.target.value)} required />
                                    <InputGroup.Text>/100</InputGroup.Text>
                                </InputGroup>
                            </Col>
                            <Col xs={2}>
                                <Button variant="danger" size="sm" onClick={() => removeMark(idx)}>✖</Button>
                            </Col>
                        </Row>
                    ))}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>Cancel</Button>
                    <Button variant="success" type="submit">{initial ? 'Save Changes' : 'Create'}</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
