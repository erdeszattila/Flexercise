import React, { useEffect, useState } from "react";
import { Product, ProductDTO, ProductStatus, ProductType } from './helper';

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  backgroundColor: "rgba(0, 0, 0, 0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const dialogStyle: React.CSSProperties = {
  backgroundColor: "#1f1f1f",
  color: "white",
  borderRadius: "10px",
  width: "420px",
  padding: "24px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
};

const headerStyle: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "20px",
};

const formStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "120px 1fr",
  gap: "12px 16px",
  alignItems: "center",
};

const inputStyle: React.CSSProperties = {
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #ccc",
};

const buttonRowStyle: React.CSSProperties = {
  marginTop: "20px",
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
};

const saveButtonStyle: React.CSSProperties = {
  padding: "8px 16px",
  backgroundColor: "#4caf50",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const cancelButtonStyle: React.CSSProperties = {
  padding: "8px 16px",
  backgroundColor: "#555",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

type DialogWindowProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  product: Product | null;
  children?: React.ReactNode;
  onSave: (updatedProduct: ProductDTO) => void;
};

const DialogWindow: React.FC<DialogWindowProps> = ({
  isOpen,
  onClose,
  title,
  product,
  children,
  onSave,
}) => {
  const [editedProduct, setEditedProduct] = useState<Product | null>(product);
  
  const productTypeOptions = Object.keys(ProductType).filter((k) =>
    isNaN(Number(k))
  );

  const statusOptions = Object.keys(ProductStatus).filter((k) =>
    isNaN(Number(k))
  );
  
  useEffect(() => {
    if(product) {
      setEditedProduct(product);
    } 
    else {
      const emptyProduct : Product = {
        id: 0,
        name: "",
        productType: ProductType.Phone,
        description: "",
        status: ProductStatus.Completed,
        created: new Date(),
        modifiedTime: new Date(),
      };
      setEditedProduct(emptyProduct);
    }
  }, [product]);
  if (!isOpen) return null;

  const handleChange = (field: keyof Product, value: string | number) => {
    setEditedProduct((prev) =>
      prev
        ? {
            ...prev,
            [field]: value,
          }
        : prev
    );
  };

const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editedProduct) {
      const productDTO : ProductDTO = {
        name: editedProduct.name,
        productType: editedProduct.productType,
        description: editedProduct.description,
        status: editedProduct.status
      };
      onSave(productDTO);
    }
    onClose();
  };

  if(!editedProduct) {return null};

  return (
  <div style={overlayStyle} onClick={onClose}>
    <div style={dialogStyle} onClick={(e) => e.stopPropagation()}>
      <h3 style={headerStyle}>{title}</h3>

      <form onSubmit={handleSubmit} style={formStyle}>
        <label>Name</label>
        <input
          type="text"
          value={editedProduct.name}
          onChange={(e) => handleChange("name", e.target.value)}
          style={inputStyle}
        />

        <label>Product Type</label>
        <select
          value={editedProduct.productType.toString()}
          onChange={(e) => handleChange("productType", Number(e.target.value))}
          style={inputStyle}
        >
          {productTypeOptions.map((type) => (
            <option
              key={type}
              value={ProductType[type as keyof typeof ProductType]}
            >
              {type}
            </option>
          ))}
        </select>

        <label>Description</label>
        <input
          type="text"
          value={editedProduct.description}
          onChange={(e) => handleChange("description", e.target.value)}
          style={inputStyle}
        />

        <label>Product Status</label>
        <select
          value={editedProduct.status.toString()}
          onChange={(e) => handleChange("status", Number(e.target.value))}
          style={inputStyle}
        >
          {statusOptions.map((status) => (
            <option
              key={status}
              value={ProductStatus[status as keyof typeof ProductStatus]}
            >
              {status}
            </option>
          ))}
        </select>

        <div style={{ gridColumn: "1 / -1" }}>
          <div style={buttonRowStyle}>
            <button
              type="submit"
              style={saveButtonStyle}
            >
              Save
            </button>

            <button
              type="button"
              onClick={onClose}
              style={cancelButtonStyle}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
);
}

export default DialogWindow;