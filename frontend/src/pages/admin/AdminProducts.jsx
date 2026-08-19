import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProducts } from '../../redux/productSlice';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const AdminProducts = () => {
  const dispatch = useDispatch();
  const { products, isLoading } = useSelector((state) => state.product);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: null,
  });

  useEffect(() => {
    dispatch(getProducts());
  }, [dispatch]);

  const handleChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleEditClick = (product) => {
    setIsEditing(true);
    setEditingId(product._id || product.id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: null,
    });
    setShowForm(true);
  };

  const handleAddNewClick = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      image: null,
    });
    setShowForm(!showForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('stock', formData.stock);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      if (isEditing) {
        await api.put(`/products/${editingId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated successfully');
      } else {
        await api.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product created successfully');
      }
      setShowForm(false);
      setIsEditing(false);
      setEditingId(null);
      dispatch(getProducts()); // Refresh list
    } catch (error) {
      toast.error(isEditing ? 'Failed to update product' : 'Failed to create product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted');
        dispatch(getProducts());
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Products Management</h1>
        <button className="btn btn-primary" onClick={handleAddNewClick}>
          {showForm ? 'Cancel' : 'Add New Product'}
        </button>
      </div>

      {showForm && (
        <div className="admin-form-container" style={{ marginBottom: '30px' }}>
          <h3>{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" name="name" value={formData.name} className="form-control" onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" value={formData.description} className="form-control" onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ display: 'flex', gap: '20px' }}>
              <div style={{ flex: 1 }}>
                <label className="form-label">Price</label>
                <input type="number" name="price" value={formData.price} className="form-control" onChange={handleChange} required />
              </div>
              <div style={{ flex: 1 }}>
                <label className="form-label">Stock</label>
                <input type="number" name="stock" value={formData.stock} className="form-control" onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input type="text" name="category" value={formData.category} className="form-control" onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Image {isEditing && '(Leave blank to keep existing)'}</label>
              <input type="file" name="image" className="form-control" onChange={handleChange} required={!isEditing} />
            </div>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Update Product' : 'Save Product'}
            </button>
          </form>
        </div>
      )}

      {isLoading ? (
        <div>Loading products...</div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id || product.id}>
                  <td>
                    <img
                      src={product.imageUrls || product.imageUrl || product.image || 'https://via.placeholder.com/50'}
                      alt={product.name}
                      style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                    />
                  </td>
                  <td>{product.name}</td>
                  <td>${product.price?.toFixed(2)}</td>
                  <td>{product.category}</td>
                  <td>
                    {product.stock > 0 ? (
                      <span style={{ color: 'green' }}>{product.stock} in stock</span>
                    ) : (
                      <span style={{ color: 'red' }}>Out of stock</span>
                    )}
                  </td>
                  <td>
                    <button 
                      className="btn btn-outline" 
                      style={{ padding: '5px 10px', fontSize: '12px', marginRight: '8px' }}
                      onClick={() => handleEditClick(product)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn"
                      style={{ padding: '5px 10px', fontSize: '12px', background: '#fee2e2', color: '#ef4444' }}
                      onClick={() => handleDelete(product._id || product.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
