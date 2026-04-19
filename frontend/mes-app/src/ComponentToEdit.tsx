import { JSX, useEffect, useState } from "react";
import {
    PhoneRegular,
    TabletRegular,
    SmartwatchRegular,
    SurfaceEarbudsRegular,
    DeviceMeetingRoomRegular,
    EditRegular,
    MoreHorizontalRegular,
    DeleteRegular,
} from "@fluentui/react-icons";
import {
    TableBody,
    TableCell,
    TableRow,
    Table,
    TableHeader,
    TableHeaderCell,
    TableCellLayout, Badge,
    TableCellActions,
    Button,
    Menu,
    MenuTrigger,
    MenuPopover,
    MenuList,
    MenuItem,
    Input
} from "@fluentui/react-components";
import type { JSXElement } from "@fluentui/react-components";
import TimeAgo from 'javascript-time-ago';
import en from 'javascript-time-ago/locale/en';
import { Product, ProductStatus, getProductStatusColor, ProductType, ProductDTO } from "./helper";
import DialogWindow from "./DialogWindow";

TimeAgo.addDefaultLocale(en)
const timeAgo = new TimeAgo('en-US')

const getProductIcon = (productType: ProductType): JSX.Element => {
    switch (productType) {
        case ProductType.Phone:
            return <PhoneRegular />;
        case ProductType.Tablet:
            return <TabletRegular />;
        case ProductType.Watch:
            return <SmartwatchRegular />;
        case ProductType.Earbuds:
            return <SurfaceEarbudsRegular />;
        default:
            return <DeviceMeetingRoomRegular />;
    }
};

const columns = [
    { columnKey: "product", label: "Product" },
    { columnKey: "type", label: "Type" },
    { columnKey: "status", label: "Status" },
    { columnKey: "description", label: "Description" },
    { columnKey: "created", label: "Created" },
    { columnKey: "modified", label: "Modified" },
];

const baseButtonStyle: React.CSSProperties = {
  padding: "6px 14px",
  borderRadius: "6px",
  border: "1px solid #555",
  cursor: "pointer",
  fontSize: "14px",
  transition: "all 0.2s ease",
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "20px",
  fontWeight: 600,
};

const headerBarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "12px 20px",
  backgroundColor: "#2b2b2b",
  color: "white",
  borderBottom: "1px solid #444",
};

const footerStyle: React.CSSProperties = {
  position: "fixed",
  bottom: 0,
  left: 0,
  width: "100%",
  padding: "8px 16px",
  backgroundColor: "#2b2b2b",
  color: "white",
  textAlign: "center",
  borderTop: "1px solid #444",
};

export const ComponentToEdit = (): JSXElement => {
    const [items, setItems] = useState<Product[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [search, setSearch] = useState("");
    const [searchQuery, setSearchQuery] = useState("");


    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('http://localhost:5000/api/products')

            setItems(await response.json());
        }
        fetchData();

    }, []);

    const handleClick = (product: Product) => {
        setSelectedProduct(product);
        setIsDialogOpen(true);    

    };

    const onSave = async (data: ProductDTO) => {
        if (selectedProduct) {
            await fetch(`http://localhost:5000/api/products/${selectedProduct.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            });

            setItems(prev =>
            prev.map(p =>
                p.id === selectedProduct.id ? { ...p, ...data } : p
            )
            );
        } else {
            const res = await fetch(`http://localhost:5000/api/products`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            });

            const created : Product = await res.json();

            setItems(prev => [...prev, created]);
        }

        setIsDialogOpen(false);
    };

    const onDelete = async(id: number) => {
        console.log(id);
        await fetch(`http://localhost:5000/api/products/${id}`, {
            method: "DELETE"
        });

        setItems(prev => prev.filter(p => p.id !== id));
    };

    const filteredRecords = items.filter((item) => {
        const filter = search.trim().toLowerCase();

        if(!filter) return true;

        const searchableValues = [
            item.id,
            item.name,
            ProductType[item.productType],
            item.description,
            ProductStatus[item.status],
            ];
        return searchableValues.some((value) => String(value).toLowerCase().includes(filter))
    });

    return (
        <>
            <div style={headerBarStyle}>
                <Button
                    style={{
                        ...baseButtonStyle,
                        backgroundColor: "blue",
                        color: "white",
                    }} 
                    onClick={() => {
                        setSelectedProduct(null);
                        setIsDialogOpen(true);
                    }}>
                    Add new product
                </Button>
                <h2 style={titleStyle}>Products</h2>
                <img src="/logo192.png" alt="Products" style={{width: "24px", height: "24px", objectFit: "contain"}}></img>
            </div>
            <div 
                style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "center",
                    justifyContent: "center"
                }}
            >
                <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e, data) => setSearchQuery(data.value)}
                />
                <Button 
                onClick={() => setSearch(searchQuery)} 
                style={{
                    ...baseButtonStyle,
                    backgroundColor: "white",
                    color: "black"
                }}
                >
                    Search
                </Button>
                <Button onClick={() => 
                    {
                        setSearch("");
                        setSearchQuery("");
                    }}
                     style={{
                        ...baseButtonStyle,
                        backgroundColor: "red"
                     }}
                >
                    Clear
                </Button>
            </div>
            <Table arial-label="Default table" style={{ minWidth: "510px" }}>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHeaderCell key={column.columnKey}>
                                {column.label}
                            </TableHeaderCell>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredRecords.map((product: Product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                <TableCellLayout>
                                    {product.name}
                                </TableCellLayout>
                                <TableCellActions>
                                    <Button
                                        icon={<EditRegular />}
                                        appearance="subtle"
                                        aria-label="Edit"
                                        onClick= {() => handleClick(product)}
                                    />
                                    <Menu positioning="below-end">
                                        <MenuTrigger disableButtonEnhancement>
                                            <Button
                                                icon={<MoreHorizontalRegular />}
                                                appearance="subtle"
                                                aria-label="More actions"
                                            />
                                        </MenuTrigger>
                                        <MenuPopover>
                                            <MenuList>
                                              <MenuItem icon={<DeleteRegular />} onClick={() => onDelete(product.id)}>
                                                Delete
                                                </MenuItem>
                                                </MenuList>
                                        </MenuPopover>
                                    </Menu>
                                </TableCellActions>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout media={getProductIcon(product.productType)}>
                                    {ProductType[product.productType]}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    <Badge role="img" title={ProductStatus[product.status]} aria-label="Active" appearance="filled" color={getProductStatusColor(product.status)} />
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {product.description}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {timeAgo.format(new Date(product.created))}
                                </TableCellLayout>
                            </TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    {timeAgo.format(new Date(product.modifiedTime))}
                                </TableCellLayout>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div style={footerStyle}>
                {new Date().toLocaleDateString()}
            </div>
            <DialogWindow
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={selectedProduct ? "Edit product" : "Add new product"} 
                product={selectedProduct}
                onSave={onSave}>
            </DialogWindow>
        </>
    );
};
