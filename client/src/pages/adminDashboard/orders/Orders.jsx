// // import { useMemo, useState } from "react";
// // import { NavLink, useLocation, useNavigate } from "react-router";
// // import { useMutation, useQueryClient } from "@tanstack/react-query";
// // import {
// //     Check,
// //     CheckCircle2,
// //     Clock,
// //     Copy,
// //     ExternalLink,
// //     Eye,
// //     Loader2,
// //     MoreHorizontal,
// //     Search,
// //     ShoppingBag,
// //     Truck,
// //     X,
// // } from "lucide-react";
// // import { toast } from "sonner";

// // import api from "@/api/axios";

// // import { Badge } from "@/components/ui/badge";
// // import { Button } from "@/components/ui/button";
// // import { Input } from "@/components/ui/input";
// // import {
// //     Select,
// //     SelectContent,
// //     SelectItem,
// //     SelectTrigger,
// //     SelectValue,
// // } from "@/components/ui/select";
// // import {
// //     DropdownMenu,
// //     DropdownMenuContent,
// //     DropdownMenuGroup,
// //     DropdownMenuItem,
// //     DropdownMenuLabel,
// //     DropdownMenuSeparator,
// //     DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";
// // import {
// //     Table,
// //     TableBody,
// //     TableCell,
// //     TableHead,
// //     TableHeader,
// //     TableRow,
// // } from "@/components/ui/table";
// // import {
// //     AlertDialog,
// //     AlertDialogAction,
// //     AlertDialogCancel,
// //     AlertDialogContent,
// //     AlertDialogDescription,
// //     AlertDialogFooter,
// //     AlertDialogHeader,
// //     AlertDialogTitle,
// // } from "@/components/ui/alert-dialog";
// // import useGet from "@/hooks/useGet";
// // import { getStatusClass } from "@/utils/orderStatus";
// // import {
// //     STATUS_ACTION_LABELS,
// //     STATUS_LABELS,
// //     canCancelOrder,
// //     formatPaymentStatus,
// //     formatPrice,
// //     getNextStatuses,
// //     isAwaitingOnlinePayment,
// // } from "@/utils/adminOrder";

// // const STATUS_TABS = [
// //     { key: "all", label: "All orders", path: "/admin/orders" },
// //     { key: "pending", label: "Pending", path: "/admin/orders/pending" },
// //     { key: "confirmed", label: "Confirmed", path: "/admin/orders/confirmed" },
// //     {
// //         key: "out_for_delivery",
// //         label: "Out for delivery",
// //         path: "/admin/orders/out-for-delivery",
// //     },
// //     { key: "delivered", label: "Delivered", path: "/admin/orders/delivered" },
// //     { key: "cancelled", label: "Cancelled", path: "/admin/orders/cancelled" },
// // ];

// // const STATUS_ICONS = {
// //     confirmed: Check,
// //     out_for_delivery: Truck,
// //     delivered: CheckCircle2,
// //     cancelled: X,
// // };

// // const STATS = [
// //     {
// //         key: "all",
// //         label: "Total orders",
// //         icon: ShoppingBag,
// //         path: "/admin/orders",
// //     },
// //     {
// //         key: "pending",
// //         label: "Pending",
// //         icon: Clock,
// //         path: "/admin/orders/pending",
// //     },
// //     {
// //         key: "out_for_delivery",
// //         label: "Out for delivery",
// //         icon: Truck,
// //         path: "/admin/orders/out-for-delivery",
// //     },
// //     {
// //         key: "delivered",
// //         label: "Delivered",
// //         icon: CheckCircle2,
// //         path: "/admin/orders/delivered",
// //     },
// // ];

// // const SORT_OPTIONS = [
// //     { value: "newest", label: "Newest first" },
// //     { value: "oldest", label: "Oldest first" },
// //     { value: "total-high", label: "Total: high to low" },
// //     { value: "total-low", label: "Total: low to high" },
// // ];


// // const Actions = ({ order, onStatusAction, onCancelOrder }) => {
// //     const navigate = useNavigate();

// //     const nextStatuses = getNextStatuses(order).filter(
// //         (status) => status !== "cancelled",
// //     );

// //     const cancelAllowed = canCancelOrder(order);
// //     const awaitingPayment = isAwaitingOnlinePayment(order);

// //     const copyOrderNumber = async () => {
// //         try {
// //             await navigator.clipboard.writeText(String(order.orderNumber));
// //             toast.success(`Copied order #${order.orderNumber}`);
// //         } catch {
// //             toast.error("Unable to copy the order number");
// //         }
// //     };

// //     return (
// //         <div
// //             className="flex justify-end"
// //             onClick={(event) => event.stopPropagation()}
// //         >
// //             <DropdownMenu>
                
// //                 <DropdownMenuTrigger
// //                     render={
// //                         <Button
// //                             variant="ghost"
// //                             size="sm"
// //                             className="rounded-lg px-2"
// //                             aria-label="Order actions"
// //                             title="Order actions"
// //                         >
// //                             <MoreHorizontal className="size-4" />
// //                         </Button>
// //                     }
// //                 />

// //                 <DropdownMenuContent align="end" className="w-64">
// //                     <DropdownMenuGroup>
// //                         <DropdownMenuLabel>Order actions</DropdownMenuLabel>

// //                         <DropdownMenuItem
// //                             onClick={() =>
// //                                 navigate(`/admin/orders/${order._id}`)
// //                             }
// //                         >
// //                             <Eye />
// //                             View order details
// //                         </DropdownMenuItem>

// //                         <DropdownMenuItem onClick={copyOrderNumber}>
// //                             <Copy />
// //                             Copy order number
// //                         </DropdownMenuItem>

// //                         <DropdownMenuItem
// //                             onClick={() =>
// //                                 navigate(
// //                                     `/order-tracking?orderNumber=${encodeURIComponent(order.orderNumber)}`,
// //                                 )
// //                             }
// //                         >
// //                             <ExternalLink />
// //                             Track order
// //                         </DropdownMenuItem>
// //                     </DropdownMenuGroup>

// //                     <DropdownMenuSeparator />

// //                     <DropdownMenuGroup>
// //                         <DropdownMenuLabel>Update status</DropdownMenuLabel>

// //                         {awaitingPayment ? (
// //                             <DropdownMenuItem disabled>
// //                                 Awaiting online payment
// //                             </DropdownMenuItem>
// //                         ) : nextStatuses.length === 0 ? (
// //                             <DropdownMenuItem disabled>
// //                                 Order is finalized
// //                             </DropdownMenuItem>
// //                         ) : (
// //                             nextStatuses.map((status) => {
// //                                 const Icon = STATUS_ICONS[status] ?? Check;

// //                                 return (
// //                                     <DropdownMenuItem
// //                                         key={status}
// //                                         onClick={() =>
// //                                             onStatusAction(order, status)
// //                                         }
// //                                     >
// //                                         <Icon />
// //                                         {STATUS_ACTION_LABELS[status]}
// //                                     </DropdownMenuItem>
// //                                 );
// //                             })
// //                         )}
// //                     </DropdownMenuGroup>

// //                     <DropdownMenuSeparator />

// //                     <DropdownMenuItem
// //                         variant="destructive"
// //                         disabled={!cancelAllowed}
// //                         title={
// //                             !cancelAllowed
// //                                 ? "Only pending cash-on-delivery orders can be cancelled"
// //                                 : undefined
// //                         }
// //                         onClick={() => onCancelOrder(order)}
// //                     >
// //                         <X />
// //                         Cancel order
// //                     </DropdownMenuItem>
// //                 </DropdownMenuContent>
// //             </DropdownMenu>
// //         </div>
// //     );
// // };


// // const OrdersList = () => {
// //     const { pathname } = useLocation();
// //     const navigate = useNavigate();
// //     const [search, setSearch] = useState("");
// //     const [sort, setSort] = useState("newest");
// //     const [statusAction, setStatusAction] = useState(null);
// //     const queryClient = useQueryClient();

// //     const { data, isLoading, isError, refetch } = useGet({
// //         url: `/admin/orders`,
// //         queryKey: ["admin-orders"],
// //         retry: false,
// //     });

// //     const orders = useMemo(() => data?.data ?? [], [data]);

// //     const activeFilter =
// //         STATUS_TABS.find((tab) => tab.path === pathname)?.key ?? "all";

// //     const counts = useMemo(() => {
// //         const next = { all: orders.length };

// //         for (const status of Object.keys(STATUS_LABELS)) {
// //             next[status] = orders.filter(
// //                 (order) => order.orderStatus === status,
// //             ).length;
// //         }

// //         return next;
// //     }, [orders]);

// //     const visibleOrders = useMemo(() => {
// //         const query = search.trim().toLowerCase();

// //         const filtered = orders.filter((order) => {
// //             if (activeFilter !== "all" && order.orderStatus !== activeFilter) {
// //                 return false;
// //             }

// //             if (!query) {
// //                 return true;
// //             }

// //             return [
// //                 order.orderNumber,
// //                 order.user?.username,
// //                 order.user?.email,
// //                 order.shippingAddress?.fullName,
// //                 order.shippingAddress?.phone,
// //             ].some((value) =>
// //                 String(value ?? "").toLowerCase().includes(query),
// //             );
// //         });

// //         const sorted = [...filtered];

// //         switch (sort) {
// //             case "oldest":
// //                 sorted.sort(
// //                     (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
// //                 );
// //                 break;
// //             case "total-high":
// //                 sorted.sort((a, b) => b.totalPrice - a.totalPrice);
// //                 break;
// //             case "total-low":
// //                 sorted.sort((a, b) => a.totalPrice - b.totalPrice);
// //                 break;
// //             default:
// //                 sorted.sort(
// //                     (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
// //                 );
// //         }

// //         return sorted;
// //     }, [orders, activeFilter, search, sort]);

// //     const { mutate: updateStatus, isPending: isUpdating } = useMutation({
// //         mutationFn: async ({ orderId, status }) => {
// //             const response = await api.patch(
// //                 `/admin/orders/${orderId}/status`,
// //                 { status },
// //             );

// //             return response.data;
// //         },
// //         onSuccess: (response) => {
// //             toast.success(response?.message || "Order status updated");

// //             setStatusAction(null);
// //             queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
// //         },
// //         onError: (error) => {
// //             toast.error(
// //                 error?.response?.data?.message ||
// //                     "Unable to update order status",
// //             );

// //             setStatusAction(null);
// //         },
// //     });

// //     if (isLoading) {
// //         return (
// //             <div className="flex min-h-60 items-center justify-center">
// //                 <Loader2 className="size-7 animate-spin text-primary" />
// //             </div>
// //         );
// //     }

// //     if (isError) {
// //         return (
// //             <div className="rounded-2xl border bg-background p-10 text-center">
// //                 <h2 className="text-lg font-bold text-foreground">
// //                     Failed to load orders
// //                 </h2>

// //                 <p className="mt-2 text-sm text-muted-foreground">
// //                     Something went wrong while fetching orders.
// //                 </p>

// //                 <Button
// //                     variant="outline"
// //                     className="mt-4"
// //                     onClick={() => refetch()}
// //                 >
// //                     Try again
// //                 </Button>
// //             </div>
// //         );
// //     }


// //     return (
// //         <div className="space-y-8">
            
// //             <div>
// //                 <h1 className="text-2xl font-semibold tracking-tight">
// //                     Orders
// //                 </h1>

// //                 <p className="mt-1 text-sm text-muted-foreground">
// //                     View and manage customer orders, statuses, and payments.
// //                 </p>
// //             </div>

            
// //             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
// //                 {STATS.map((stat) => {
// //                     const Icon = stat.icon;

// //                     return (
// //                         <button
// //                             key={stat.key}
// //                             type="button"
// //                             onClick={() => navigate(stat.path)}
// //                             className={`rounded-2xl border bg-background p-5 text-left transition-colors hover:bg-muted/50 ${
// //                                 activeFilter === stat.key
// //                                     ? "border-primary ring-1 ring-primary"
// //                                     : ""
// //                             }`}
// //                         >
// //                             <div className="flex items-center justify-between">
// //                                 <span className="text-sm text-muted-foreground">
// //                                     {stat.label}
// //                                 </span>

// //                                 <Icon className="size-4 text-muted-foreground" />
// //                             </div>

// //                             <p className="mt-2 text-2xl font-bold text-foreground">
// //                                 {counts[stat.key] ?? 0}
// //                             </p>
// //                         </button>
// //                     );
// //                 })}
// //             </div>

            
// //             <div className="flex flex-col gap-3 rounded-2xl border bg-background p-5 sm:flex-row sm:items-center">
// //                 <div className="relative flex-1">
// //                     <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

// //                     <Input
// //                         value={search}
// //                         onChange={(event) => setSearch(event.target.value)}
// //                         placeholder="Search by order number, customer, email, or phone..."
// //                         className="h-11 rounded-xl pl-11 pr-4 text-[15px] shadow-none"
// //                     />
// //                 </div>

// //                 <Select value={sort} onValueChange={setSort}>
// //                     <SelectTrigger className="h-11 w-full rounded-xl sm:w-48">
// //                         <SelectValue />
// //                     </SelectTrigger>

// //                     <SelectContent>
// //                         {SORT_OPTIONS.map((option) => (
// //                             <SelectItem key={option.value} value={option.value}>
// //                                 {option.label}
// //                             </SelectItem>
// //                         ))}
// //                     </SelectContent>
// //                 </Select>
// //             </div>

            
// //             <div className="flex flex-wrap gap-2">
// //                 {STATUS_TABS.map((tab) => (
// //                     <NavLink
// //                         key={tab.key}
// //                         to={tab.path}
// //                         end
// //                         className={({ isActive }) =>
// //                             `flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
// //                                 isActive
// //                                     ? "border-primary bg-primary text-primary-foreground"
// //                                     : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
// //                             }`
// //                         }
// //                     >
// //                         {tab.label}

// //                         <span
// //                             className={`rounded-full px-1.5 py-0.5 text-xs ${
// //                                 pathname === tab.path
// //                                     ? "bg-primary-foreground/20 text-primary-foreground"
// //                                     : "bg-muted text-muted-foreground"
// //                             }`}
// //                         >
// //                             {counts[tab.key] ?? 0}
// //                         </span>
// //                     </NavLink>
// //                 ))}
// //             </div>


            
// //             {visibleOrders.length === 0 ? (
// //                 <div className="rounded-2xl border bg-background p-10 text-center">
// //                     <h2 className="text-lg font-bold text-foreground">
// //                         {orders.length === 0 ? "No orders yet" : "No results"}
// //                     </h2>

// //                     <p className="mt-2 text-sm text-muted-foreground">
// //                         {orders.length === 0
// //                             ? "Orders placed by customers will appear here."
// //                             : "No orders match your search or filter."}
// //                     </p>

// //                     {orders.length > 0 && search && (
// //                         <Button
// //                             variant="outline"
// //                             className="mt-4"
// //                             onClick={() => setSearch("")}
// //                         >
// //                             Clear search
// //                         </Button>
// //                     )}
// //                 </div>
// //             ) : (
// //                 <div className="overflow-hidden rounded-2xl border bg-card">
// //                     <div className="overflow-x-auto">
// //                         <Table>
// //                             <TableHeader>
// //                                 <TableRow className="hover:bg-transparent">
// //                                     <TableHead className="h-12 px-5">
// //                                         Order
// //                                     </TableHead>

// //                                     <TableHead className="h-12 px-5">
// //                                         Customer
// //                                     </TableHead>

// //                                     <TableHead className="h-12 px-5">
// //                                         Status
// //                                     </TableHead>

// //                                     <TableHead className="h-12 px-5">
// //                                         Payment
// //                                     </TableHead>

// //                                     <TableHead className="h-12 px-5">
// //                                         Total
// //                                     </TableHead>

// //                                     <TableHead className="h-12 px-5 text-right">
// //                                         Actions
// //                                     </TableHead>
// //                                 </TableRow>
// //                             </TableHeader>


// //                             <TableBody>
// //                                 {visibleOrders.map((order) => (
// //                                     <TableRow
// //                                         key={order._id}
// //                                         className="cursor-pointer"
// //                                         onClick={() =>
// //                                             navigate(
// //                                                 `/admin/orders/${order._id}`,
// //                                             )
// //                                         }
// //                                     >
// //                                         <TableCell className="px-5 py-4">
// //                                             <div className="font-medium text-foreground">
// //                                                 #{order.orderNumber}
// //                                             </div>

// //                                             <div className="text-xs text-muted-foreground">
// //                                                 {`Placed ${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`}
// //                                             </div>
// //                                         </TableCell>

// //                                         <TableCell className="px-5 py-4">
// //                                             <div className="font-medium text-foreground">
// //                                                 {order.shippingAddress
// //                                                     ?.fullName ||
// //                                                     order.user?.username}
// //                                             </div>

// //                                             <div className="text-xs text-muted-foreground">
// //                                                 {order.user?.email}
// //                                             </div>
// //                                         </TableCell>

// //                                         <TableCell className="px-5 py-4">
// //                                             <Badge
// //                                                 className={getStatusClass(
// //                                                     order.orderStatus,
// //                                                 )}
// //                                             >
// //                                                 {STATUS_LABELS[
// //                                                     order.orderStatus
// //                                                 ] ?? order.orderStatus}
// //                                             </Badge>
// //                                         </TableCell>

// //                                         <TableCell className="px-5 py-4">
// //                                             <div className="font-medium text-foreground">
// //                                                 {order.paymentMethod === "online"
// //                                                     ? "Online"
// //                                                     : "Cash on delivery"}
// //                                             </div>

// //                                             <div className="text-xs text-muted-foreground">
// //                                                 {formatPaymentStatus(
// //                                                     order.paymentStatus,
// //                                                 )}
// //                                             </div>
// //                                         </TableCell>

// //                                         <TableCell className="px-5 py-4 font-medium text-foreground">
// //                                             {formatPrice(order.totalPrice)}
// //                                         </TableCell>

// //                                         <TableCell className="px-5 py-4">
// //                                             <Actions
// //                                                 order={order}
// //                                                 onStatusAction={(target, status) =>
// //                                                     setStatusAction({
// //                                                         order: target,
// //                                                         status,
// //                                                     })
// //                                                 }
// //                                                 onCancelOrder={(target) =>
// //                                                     setStatusAction({
// //                                                         order: target,
// //                                                         status: "cancelled",
// //                                                     })
// //                                                 }
// //                                             />
// //                                         </TableCell>
// //                                     </TableRow>
// //                                 ))}
// //                             </TableBody>
// //                         </Table>
// //                     </div>
// //                 </div>
// //             )}


            
// //             <AlertDialog
// //                 open={Boolean(statusAction)}
// //                 onOpenChange={(open) => {
// //                     if (!open && !isUpdating) {
// //                         setStatusAction(null);
// //                     }
// //                 }}
// //             >
// //                 <AlertDialogContent>
// //                     <AlertDialogHeader>
// //                         <AlertDialogTitle>
// //                             {statusAction?.status === "cancelled"
// //                                 ? "Cancel this order?"
// //                                 : "Update order status?"}
// //                         </AlertDialogTitle>

// //                         <AlertDialogDescription>
// //                             {statusAction?.status === "cancelled" ? (
// //                                 <>
// //                                     You are about to cancel order{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         #{statusAction?.order?.orderNumber}
// //                                     </span>
// //                                     . The reserved cake stock will be restored
// //                                     and the customer will see the order as
// //                                     cancelled. This cannot be undone.
// //                                 </>
// //                             ) : (
// //                                 <>
// //                                     Mark order{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         #{statusAction?.order?.orderNumber}
// //                                     </span>{" "}
// //                                     as{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         {
// //                                             STATUS_LABELS[
// //                                                 statusAction?.status
// //                                             ]
// //                                         }
// //                                     </span>
// //                                     ?{" "}
// //                                     {statusAction?.status === "delivered"
// //                                         ? order.paymentMethod ===
// //                                           "cash_on_delivery"
// //                                             ? "The delivery date will be recorded and the payment status will be marked as paid. "
// //                                             : "The delivery date will be recorded. "
// //                                         : ""}
// //                                     The customer will see the updated status
// //                                     when tracking their order.
// //                                 </>
// //                             )}
// //                         </AlertDialogDescription>
// //                     </AlertDialogHeader>

// //                     <AlertDialogFooter>
// //                         <AlertDialogCancel disabled={isUpdating}>
// //                             Go back
// //                         </AlertDialogCancel>

// //                         <AlertDialogAction
// //                             disabled={isUpdating}
// //                             onClick={(event) => {
// //                                 event.preventDefault();
// //                                 updateStatus({
// //                                     orderId: statusAction.order._id,
// //                                     status: statusAction.status,
// //                                 });
// //                             }}
// //                         >
// //                             {isUpdating
// //                                 ? "Updating..."
// //                                 : statusAction?.status === "cancelled"
// //                                   ? "Yes, cancel order"
// //                                   : "Update status"}
// //                         </AlertDialogAction>
// //                     </AlertDialogFooter>
// //                 </AlertDialogContent>
// //             </AlertDialog>
// //         </div>
// //     );
// // };

// // export default OrdersList;

// import { useMemo, useState } from "react";
// import { NavLink, useLocation, useNavigate } from "react-router";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//     CalendarDays,
//     Check,
//     CheckCircle2,
//     Clock,
//     Copy,
//     ExternalLink,
//     Eye,
//     Loader2,
//     MoreHorizontal,
//     Search,
//     ShoppingBag,
//     Truck,
//     X,
//     Zap,
// } from "lucide-react";
// import { toast } from "sonner";

// import api from "@/api/axios";

// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";
// import {
//     DropdownMenu,
//     DropdownMenuContent,
//     DropdownMenuGroup,
//     DropdownMenuItem,
//     DropdownMenuLabel,
//     DropdownMenuSeparator,
//     DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//     Table,
//     TableBody,
//     TableCell,
//     TableHead,
//     TableHeader,
//     TableRow,
// } from "@/components/ui/table";
// import {
//     AlertDialog,
//     AlertDialogAction,
//     AlertDialogCancel,
//     AlertDialogContent,
//     AlertDialogDescription,
//     AlertDialogFooter,
//     AlertDialogHeader,
//     AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import useGet from "@/hooks/useGet";
// import { getStatusClass } from "@/utils/orderStatus";
// import {
//     STATUS_ACTION_LABELS,
//     STATUS_LABELS,
//     canCancelOrder,
//     formatPaymentStatus,
//     formatPrice,
//     getNextStatuses,
//     isAwaitingOnlinePayment,
// } from "@/utils/adminOrder";

// const STATUS_TABS = [
//     { key: "all", label: "All orders", path: "/admin/orders" },
//     { key: "pending", label: "Pending", path: "/admin/orders/pending" },
//     { key: "confirmed", label: "Confirmed", path: "/admin/orders/confirmed" },
//     {
//         key: "out_for_delivery",
//         label: "Out for delivery",
//         path: "/admin/orders/out-for-delivery",
//     },
//     { key: "delivered", label: "Delivered", path: "/admin/orders/delivered" },
//     { key: "cancelled", label: "Cancelled", path: "/admin/orders/cancelled" },
// ];

// const STATUS_ICONS = {
//     confirmed: Check,
//     out_for_delivery: Truck,
//     delivered: CheckCircle2,
//     cancelled: X,
// };

// const STATS = [
//     {
//         key: "all",
//         label: "Total orders",
//         icon: ShoppingBag,
//         path: "/admin/orders",
//     },
//     {
//         key: "pending",
//         label: "Pending",
//         icon: Clock,
//         path: "/admin/orders/pending",
//     },
//     {
//         key: "out_for_delivery",
//         label: "Out for delivery",
//         icon: Truck,
//         path: "/admin/orders/out-for-delivery",
//     },
//     {
//         key: "delivered",
//         label: "Delivered",
//         icon: CheckCircle2,
//         path: "/admin/orders/delivered",
//     },
// ];

// const SORT_OPTIONS = [
//     { value: "newest", label: "Newest first" },
//     { value: "oldest", label: "Oldest first" },
//     { value: "delivery-date", label: "Delivery date: soonest" },
//     { value: "total-high", label: "Total: high to low" },
//     { value: "total-low", label: "Total: low to high" },
// ];

// // scheduledFor is stored as Kuwait midnight, so always format it in
// // Kuwait time. Otherwise admins in other timezones could see the wrong day.
// const formatScheduledDate = (value) =>
//     value
//         ? new Date(value).toLocaleDateString("en-US", {
//               timeZone: "Asia/Kuwait",
//               weekday: "short",
//               year: "numeric",
//               month: "short",
//               day: "numeric",
//           })
//         : "";

// const isScheduledOrder = (order) =>
//     order?.deliveryType === "scheduled" && Boolean(order?.scheduledFor);

// const Actions = ({ order, onStatusAction, onCancelOrder }) => {
//     const navigate = useNavigate();

//     const nextStatuses = getNextStatuses(order).filter(
//         (status) => status !== "cancelled",
//     );

//     const cancelAllowed = canCancelOrder(order);
//     const awaitingPayment = isAwaitingOnlinePayment(order);

//     const copyOrderNumber = async () => {
//         try {
//             await navigator.clipboard.writeText(String(order.orderNumber));
//             toast.success(`Copied order #${order.orderNumber}`);
//         } catch {
//             toast.error("Unable to copy the order number");
//         }
//     };

//     return (
//         <div
//             className="flex justify-end"
//             onClick={(event) => event.stopPropagation()}
//         >
//             <DropdownMenu>
//                 <DropdownMenuTrigger
//                     render={
//                         <Button
//                             variant="ghost"
//                             size="sm"
//                             className="rounded-lg px-2"
//                             aria-label="Order actions"
//                             title="Order actions"
//                         >
//                             <MoreHorizontal className="size-4" />
//                         </Button>
//                     }
//                 />

//                 <DropdownMenuContent align="end" className="w-64">
//                     <DropdownMenuGroup>
//                         <DropdownMenuLabel>Order actions</DropdownMenuLabel>

//                         <DropdownMenuItem
//                             onClick={() =>
//                                 navigate(`/admin/orders/${order._id}`)
//                             }
//                         >
//                             <Eye />
//                             View order details
//                         </DropdownMenuItem>

//                         <DropdownMenuItem onClick={copyOrderNumber}>
//                             <Copy />
//                             Copy order number
//                         </DropdownMenuItem>

//                         <DropdownMenuItem
//                             onClick={() =>
//                                 navigate(
//                                     `/order-tracking?orderNumber=${encodeURIComponent(order.orderNumber)}`,
//                                 )
//                             }
//                         >
//                             <ExternalLink />
//                             Track order
//                         </DropdownMenuItem>
//                     </DropdownMenuGroup>

//                     <DropdownMenuSeparator />

//                     <DropdownMenuGroup>
//                         <DropdownMenuLabel>Update status</DropdownMenuLabel>

//                         {awaitingPayment ? (
//                             <DropdownMenuItem disabled>
//                                 Awaiting online payment
//                             </DropdownMenuItem>
//                         ) : nextStatuses.length === 0 ? (
//                             <DropdownMenuItem disabled>
//                                 Order is finalized
//                             </DropdownMenuItem>
//                         ) : (
//                             nextStatuses.map((status) => {
//                                 const Icon = STATUS_ICONS[status] ?? Check;

//                                 return (
//                                     <DropdownMenuItem
//                                         key={status}
//                                         onClick={() =>
//                                             onStatusAction(order, status)
//                                         }
//                                     >
//                                         <Icon />
//                                         {STATUS_ACTION_LABELS[status]}
//                                     </DropdownMenuItem>
//                                 );
//                             })
//                         )}
//                     </DropdownMenuGroup>

//                     <DropdownMenuSeparator />

//                     <DropdownMenuItem
//                         variant="destructive"
//                         disabled={!cancelAllowed}
//                         title={
//                             !cancelAllowed
//                                 ? "Only pending cash-on-delivery orders can be cancelled"
//                                 : undefined
//                         }
//                         onClick={() => onCancelOrder(order)}
//                     >
//                         <X />
//                         Cancel order
//                     </DropdownMenuItem>
//                 </DropdownMenuContent>
//             </DropdownMenu>
//         </div>
//     );
// };

// const DeliveryCell = ({ order }) => {
//     if (isScheduledOrder(order)) {
//         return (
//             <>
//                 <div className="flex items-center gap-1.5 font-medium text-foreground">
//                     <CalendarDays className="size-3.5 text-primary" />
//                     {formatScheduledDate(order.scheduledFor, language)}
//                 </div>

//                 <div className="text-xs text-muted-foreground">
//                     Scheduled
//                     {order.shippingAddress?.zipCode
//                         ? ` · ${order.shippingAddress.zipCode}`
//                         : ""}
//                 </div>
//             </>
//         );
//     }

//     return (
//         <>
//             <div className="flex items-center gap-1.5 font-medium text-foreground">
//                 <Zap className="size-3.5 text-muted-foreground" />
//                 As soon as possible
//             </div>

//             <div className="text-xs text-muted-foreground">
//                 {order.shippingAddress?.governorate}
//                 {order.shippingAddress?.zipCode
//                     ? ` · ${order.shippingAddress.zipCode}`
//                     : ""}
//             </div>
//         </>
//     );
// };

// const OrdersList = () => {
//     const { pathname } = useLocation();
//     const navigate = useNavigate();
//     const [search, setSearch] = useState("");
//     const [sort, setSort] = useState("newest");
//     const [statusAction, setStatusAction] = useState(null);
//     const queryClient = useQueryClient();

//     const { data, isLoading, isError, refetch } = useGet({
//         url: `/admin/orders`,
//         queryKey: ["admin-orders"],
//         retry: false,
//     });

//     const orders = useMemo(() => data?.data ?? [], [data]);

//     const activeFilter =
//         STATUS_TABS.find((tab) => tab.path === pathname)?.key ?? "all";

//     const counts = useMemo(() => {
//         const next = { all: orders.length };

//         for (const status of Object.keys(STATUS_LABELS)) {
//             next[status] = orders.filter(
//                 (order) => order.orderStatus === status,
//             ).length;
//         }

//         return next;
//     }, [orders]);

//     const visibleOrders = useMemo(() => {
//         const query = search.trim().toLowerCase();

//         const filtered = orders.filter((order) => {
//             if (activeFilter !== "all" && order.orderStatus !== activeFilter) {
//                 return false;
//             }

//             if (!query) {
//                 return true;
//             }

//             return [
//                 order.orderNumber,
//                 order.user?.username,
//                 order.user?.email,
//                 order.shippingAddress?.fullName,
//                 order.shippingAddress?.phone,
//                 order.shippingAddress?.zipCode,
//             ].some((value) =>
//                 String(value ?? "").toLowerCase().includes(query),
//             );
//         });

//         const sorted = [...filtered];

//         switch (sort) {
//             case "oldest":
//                 sorted.sort(
//                     (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
//                 );
//                 break;
//             case "delivery-date":
//                 // Scheduled orders first (soonest date first),
//                 // "order now" orders after them (newest first).
//                 sorted.sort((a, b) => {
//                     const aScheduled = isScheduledOrder(a);
//                     const bScheduled = isScheduledOrder(b);

//                     if (aScheduled && bScheduled) {
//                         return (
//                             new Date(a.scheduledFor) -
//                             new Date(b.scheduledFor)
//                         );
//                     }

//                     if (aScheduled) return -1;
//                     if (bScheduled) return 1;

//                     return new Date(b.createdAt) - new Date(a.createdAt);
//                 });
//                 break;
//             case "total-high":
//                 sorted.sort((a, b) => b.totalPrice - a.totalPrice);
//                 break;
//             case "total-low":
//                 sorted.sort((a, b) => a.totalPrice - b.totalPrice);
//                 break;
//             default:
//                 sorted.sort(
//                     (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
//                 );
//         }

//         return sorted;
//     }, [orders, activeFilter, search, sort]);

//     const { mutate: updateStatus, isPending: isUpdating } = useMutation({
//         mutationFn: async ({ orderId, status }) => {
//             const response = await api.patch(
//                 `/admin/orders/${orderId}/status`,
//                 { status },
//             );

//             return response.data;
//         },
//         onSuccess: (response) => {
//             toast.success(response?.message || "Order status updated");

//             setStatusAction(null);
//             queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
//         },
//         onError: (error) => {
//             toast.error(
//                 error?.response?.data?.message ||
//                     "Unable to update order status",
//             );

//             setStatusAction(null);
//         },
//     });

//     if (isLoading) {
//         return (
//             <div className="flex min-h-60 items-center justify-center">
//                 <Loader2 className="size-7 animate-spin text-primary" />
//             </div>
//         );
//     }

//     if (isError) {
//         return (
//             <div className="rounded-2xl border bg-background p-10 text-center">
//                 <h2 className="text-lg font-bold text-foreground">
//                     Failed to load orders
//                 </h2>

//                 <p className="mt-2 text-sm text-muted-foreground">
//                     Something went wrong while fetching orders.
//                 </p>

//                 <Button
//                     variant="outline"
//                     className="mt-4"
//                     onClick={() => refetch()}
//                 >
//                     Try again
//                 </Button>
//             </div>
//         );
//     }

//     return (
//         <div className="space-y-8">
//             <div>
//                 <h1 className="text-2xl font-semibold tracking-tight">
//                     Orders
//                 </h1>

//                 <p className="mt-1 text-sm text-muted-foreground">
//                     View and manage customer orders, statuses, and payments.
//                 </p>
//             </div>

//             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//                 {STATS.map((stat) => {
//                     const Icon = stat.icon;

//                     return (
//                         <button
//                             key={stat.key}
//                             type="button"
//                             onClick={() => navigate(stat.path)}
//                             className={`rounded-2xl border bg-background p-5 text-left transition-colors hover:bg-muted/50 ${
//                                 activeFilter === stat.key
//                                     ? "border-primary ring-1 ring-primary"
//                                     : ""
//                             }`}
//                         >
//                             <div className="flex items-center justify-between">
//                                 <span className="text-sm text-muted-foreground">
//                                     {stat.label}
//                                 </span>

//                                 <Icon className="size-4 text-muted-foreground" />
//                             </div>

//                             <p className="mt-2 text-2xl font-bold text-foreground">
//                                 {counts[stat.key] ?? 0}
//                             </p>
//                         </button>
//                     );
//                 })}
//             </div>

//             <div className="flex flex-col gap-3 rounded-2xl border bg-background p-5 sm:flex-row sm:items-center">
//                 <div className="relative flex-1">
//                     <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

//                     <Input
//                         value={search}
//                         onChange={(event) => setSearch(event.target.value)}
//                         placeholder="Search by order number, customer, email, phone, or zip code..."
//                         className="h-11 rounded-xl pl-11 pr-4 text-[15px] shadow-none"
//                     />
//                 </div>

//                 <Select value={sort} onValueChange={setSort}>
//                     <SelectTrigger className="h-11 w-full rounded-xl sm:w-56">
//                         <SelectValue />
//                     </SelectTrigger>

//                     <SelectContent>
//                         {SORT_OPTIONS.map((option) => (
//                             <SelectItem key={option.value} value={option.value}>
//                                 {option.label}
//                             </SelectItem>
//                         ))}
//                     </SelectContent>
//                 </Select>
//             </div>

//             <div className="flex flex-wrap gap-2">
//                 {STATUS_TABS.map((tab) => (
//                     <NavLink
//                         key={tab.key}
//                         to={tab.path}
//                         end
//                         className={({ isActive }) =>
//                             `flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
//                                 isActive
//                                     ? "border-primary bg-primary text-primary-foreground"
//                                     : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
//                             }`
//                         }
//                     >
//                         {tab.label}

//                         <span
//                             className={`rounded-full px-1.5 py-0.5 text-xs ${
//                                 pathname === tab.path
//                                     ? "bg-primary-foreground/20 text-primary-foreground"
//                                     : "bg-muted text-muted-foreground"
//                             }`}
//                         >
//                             {counts[tab.key] ?? 0}
//                         </span>
//                     </NavLink>
//                 ))}
//             </div>

//             {visibleOrders.length === 0 ? (
//                 <div className="rounded-2xl border bg-background p-10 text-center">
//                     <h2 className="text-lg font-bold text-foreground">
//                         {orders.length === 0 ? "No orders yet" : "No results"}
//                     </h2>

//                     <p className="mt-2 text-sm text-muted-foreground">
//                         {orders.length === 0
//                             ? "Orders placed by customers will appear here."
//                             : "No orders match your search or filter."}
//                     </p>

//                     {orders.length > 0 && search && (
//                         <Button
//                             variant="outline"
//                             className="mt-4"
//                             onClick={() => setSearch("")}
//                         >
//                             Clear search
//                         </Button>
//                     )}
//                 </div>
//             ) : (
//                 <div className="overflow-hidden rounded-2xl border bg-card">
//                     <div className="overflow-x-auto">
//                         <Table>
//                             <TableHeader>
//                                 <TableRow className="hover:bg-transparent">
//                                     <TableHead className="h-12 px-5">
//                                         Order
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5">
//                                         Customer
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5">
//                                         Delivery
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5">
//                                         Status
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5">
//                                         Payment
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5">
//                                         Total
//                                     </TableHead>

//                                     <TableHead className="h-12 px-5 text-right">
//                                         Actions
//                                     </TableHead>
//                                 </TableRow>
//                             </TableHeader>

//                             <TableBody>
//                                 {visibleOrders.map((order) => (
//                                     <TableRow
//                                         key={order._id}
//                                         className="cursor-pointer"
//                                         onClick={() =>
//                                             navigate(
//                                                 `/admin/orders/${order._id}`,
//                                             )
//                                         }
//                                     >
//                                         <TableCell className="px-5 py-4">
//                                             <div className="font-medium text-foreground">
//                                                 #{order.orderNumber}
//                                             </div>

//                                             <div className="text-xs text-muted-foreground">
//                                                 {`Placed ${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`}
//                                             </div>
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4">
//                                             <div className="font-medium text-foreground">
//                                                 {order.shippingAddress
//                                                     ?.fullName ||
//                                                     order.user?.username}
//                                             </div>

//                                             <div className="text-xs text-muted-foreground">
//                                                 {order.user?.email}
//                                             </div>
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4">
//                                             <DeliveryCell order={order} />
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4">
//                                             <Badge
//                                                 className={getStatusClass(
//                                                     order.orderStatus,
//                                                 )}
//                                             >
//                                                 {STATUS_LABELS[
//                                                     order.orderStatus
//                                                 ] ?? order.orderStatus}
//                                             </Badge>
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4">
//                                             <div className="font-medium text-foreground">
//                                                 {order.paymentMethod === "online"
//                                                     ? "Online"
//                                                     : "Cash on delivery"}
//                                             </div>

//                                             <div className="text-xs text-muted-foreground">
//                                                 {formatPaymentStatus(
//                                                     order.paymentStatus,
//                                                 )}
//                                             </div>
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4 font-medium text-foreground">
//                                             {formatPrice(order.totalPrice)}
//                                         </TableCell>

//                                         <TableCell className="px-5 py-4">
//                                             <Actions
//                                                 order={order}
//                                                 onStatusAction={(target, status) =>
//                                                     setStatusAction({
//                                                         order: target,
//                                                         status,
//                                                     })
//                                                 }
//                                                 onCancelOrder={(target) =>
//                                                     setStatusAction({
//                                                         order: target,
//                                                         status: "cancelled",
//                                                     })
//                                                 }
//                                             />
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                             </TableBody>
//                         </Table>
//                     </div>
//                 </div>
//             )}

//             <AlertDialog
//                 open={Boolean(statusAction)}
//                 onOpenChange={(open) => {
//                     if (!open && !isUpdating) {
//                         setStatusAction(null);
//                     }
//                 }}
//             >
//                 <AlertDialogContent>
//                     <AlertDialogHeader>
//                         <AlertDialogTitle>
//                             {statusAction?.status === "cancelled"
//                                 ? "Cancel this order?"
//                                 : "Update order status?"}
//                         </AlertDialogTitle>

//                         <AlertDialogDescription>
//                             {statusAction?.status === "cancelled" ? (
//                                 <>
//                                     You are about to cancel order{" "}
//                                     <span className="font-medium text-foreground">
//                                         #{statusAction?.order?.orderNumber}
//                                     </span>
//                                     . The reserved cake stock will be restored
//                                     and the customer will see the order as
//                                     cancelled. This cannot be undone.
//                                 </>
//                             ) : (
//                                 <>
//                                     Mark order{" "}
//                                     <span className="font-medium text-foreground">
//                                         #{statusAction?.order?.orderNumber}
//                                     </span>{" "}
//                                     as{" "}
//                                     <span className="font-medium text-foreground">
//                                         {
//                                             STATUS_LABELS[
//                                                 statusAction?.status
//                                             ]
//                                         }
//                                     </span>
//                                     ?{" "}
//                                     {isScheduledOrder(statusAction?.order) &&
//                                     statusAction?.status !== "cancelled"
//                                         ? `This order is scheduled for ${formatScheduledDate(statusAction.order.scheduledFor)}. `
//                                         : ""}
//                                     {statusAction?.status === "delivered"
//                                         ? statusAction?.order
//                                               ?.paymentMethod ===
//                                           "cash_on_delivery"
//                                             ? "The delivery date will be recorded and the payment status will be marked as paid. "
//                                             : "The delivery date will be recorded. "
//                                         : ""}
//                                     The customer will see the updated status
//                                     when tracking their order.
//                                 </>
//                             )}
//                         </AlertDialogDescription>
//                     </AlertDialogHeader>

//                     <AlertDialogFooter>
//                         <AlertDialogCancel disabled={isUpdating}>
//                             Go back
//                         </AlertDialogCancel>

//                         <AlertDialogAction
//                             disabled={isUpdating}
//                             onClick={(event) => {
//                                 event.preventDefault();
//                                 updateStatus({
//                                     orderId: statusAction.order._id,
//                                     status: statusAction.status,
//                                 });
//                             }}
//                         >
//                             {isUpdating
//                                 ? "Updating..."
//                                 : statusAction?.status === "cancelled"
//                                   ? "Yes, cancel order"
//                                   : "Update status"}
//                         </AlertDialogAction>
//                     </AlertDialogFooter>
//                 </AlertDialogContent>
//             </AlertDialog>
//         </div>
//     );
// };

// export default OrdersList;


import { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    CalendarDays,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    ExternalLink,
    Eye,
    Loader2,
    MoreHorizontal,
    Search,
    ShoppingBag,
    Truck,
    X,
    Zap,
} from "lucide-react";
import { toast } from "sonner";

import api from "@/api/axios";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import useGet from "@/hooks/useGet";
import { useAdminTranslation } from "@/utils/adminTranslation";
import { useLanguage } from "@/context/LanguageContext";
import { getStatusClass } from "@/utils/orderStatus";
import {
    STATUS_ACTION_LABELS,
    STATUS_LABELS,
    canCancelOrder,
    formatPaymentStatus,
    formatPrice,
    getNextStatuses,
    isAwaitingOnlinePayment,
} from "@/utils/adminOrder";

const STATUS_TABS = [
    { key: "all", label: "All Orders", path: "/admin/orders" },
    { key: "pending", label: "New Orders", path: "/admin/orders/pending" },
    {
        key: "confirmed",
        label: "Preparing Orders",
        path: "/admin/orders/confirmed",
    },
    {
        key: "out_for_delivery",
        label: "Dispatched Orders",
        path: "/admin/orders/out-for-delivery",
    },
    {
        key: "delivered",
        label: "Delivered Orders",
        path: "/admin/orders/delivered",
    },
    {
        key: "cancelled",
        label: "Cancelled Orders",
        path: "/admin/orders/cancelled",
    },
];

const STATUS_ICONS = {
    confirmed: Check,
    out_for_delivery: Truck,
    delivered: CheckCircle2,
    cancelled: X,
};

const STATS = [
    {
        key: "all",
        label: "All Orders",
        icon: ShoppingBag,
        path: "/admin/orders",
    },
    {
        key: "pending",
        label: "New Orders",
        icon: Clock,
        path: "/admin/orders/pending",
    },
    {
        key: "confirmed",
        label: "Preparing Orders",
        icon: Check,
        path: "/admin/orders/confirmed",
    },
    {
        key: "out_for_delivery",
        label: "Dispatched Orders",
        icon: Truck,
        path: "/admin/orders/out-for-delivery",
    },
    {
        key: "delivered",
        label: "Delivered Orders",
        icon: CheckCircle2,
        path: "/admin/orders/delivered",
    },
];

const SORT_OPTIONS = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "delivery-date", label: "Delivery time: soonest" },
    { value: "total-high", label: "Total: high to low" },
    { value: "total-low", label: "Total: low to high" },
];

// scheduledFor holds the Kuwait date + start time of the slot, so always
// format it in Kuwait time. Otherwise admins in other timezones could see
// the wrong day.
const formatScheduledDate = (value, language) =>
    value
        ? new Date(value).toLocaleDateString(language === "ar" ? "ar-KW" : "en-US", {
              timeZone: "Asia/Kuwait",
              weekday: "short",
              year: "numeric",
              month: "short",
              day: "numeric",
          })
        : "";

// "14:00-16:00" -> "02:00 PM - 04:00 PM"
const formatTimeSlot = (slot, language) => {
    if (!slot) {
        return "";
    }

    const to12Hour = (time) => {
        const [hours, minutes] = time.split(":").map(Number);
        const period =
            language === "ar"
                ? hours >= 12
                    ? "م"
                    : "ص"
                : hours >= 12
                  ? "PM"
                  : "AM";
        const hour12 = hours % 12 || 12;

        return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
    };

    return slot.split("-").map(to12Hour).join(" - ");
};

// "Fri, Nov 20, 2026 · 02:00 PM - 04:00 PM"
const formatScheduleText = (order, language) => {
    const date = formatScheduledDate(order?.scheduledFor, language);
    const slot = formatTimeSlot(order?.scheduledTimeSlot, language);

    return slot ? `${date} · ${slot}` : date;
};

const isScheduledOrder = (order) =>
    order?.deliveryType === "scheduled" && Boolean(order?.scheduledFor);

const Actions = ({ order, onStatusAction, onCancelOrder }) => {
    const navigate = useNavigate();
    const tx = useAdminTranslation();

    const nextStatuses = getNextStatuses(order).filter(
        (status) => status !== "cancelled",
    );

    const cancelAllowed = canCancelOrder(order);
    const awaitingPayment = isAwaitingOnlinePayment(order);

    const copyOrderNumber = async () => {
        try {
            await navigator.clipboard.writeText(String(order.orderNumber));
            toast.success(`${tx("Copied")} ${tx("order")} #${order.orderNumber}`);
        } catch {
            toast.error(tx("Unable to copy the order number"));
        }
    };

    return (
        <div
            className="flex justify-end"
            onClick={(event) => event.stopPropagation()}
        >
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-lg px-2"
                            aria-label={tx("Order actions")}
                            title={tx("Order actions")}
                        >
                            <MoreHorizontal className="size-4" />
                        </Button>
                    }
                />

                <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>{tx("Order actions")}</DropdownMenuLabel>

                        <DropdownMenuItem
                            onClick={() =>
                                navigate(`/admin/orders/${order._id}`)
                            }
                        >
                            <Eye />
                            {tx("View order details")}
                        </DropdownMenuItem>

                        <DropdownMenuItem onClick={copyOrderNumber}>
                            <Copy />
                            {tx("Copy order number")}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={() =>
                                navigate(
                                    `/order-tracking?orderNumber=${encodeURIComponent(order.orderNumber)}`,
                                )
                            }
                        >
                            <ExternalLink />
                            {tx("Track order")}
                        </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                        <DropdownMenuLabel>{tx("Update status")}</DropdownMenuLabel>

                        {awaitingPayment ? (
                            <DropdownMenuItem disabled>
                                {tx("Awaiting online payment")}
                            </DropdownMenuItem>
                        ) : nextStatuses.length === 0 ? (
                            <DropdownMenuItem disabled>
                                {tx("Order is finalized")}
                            </DropdownMenuItem>
                        ) : (
                            nextStatuses.map((status) => {
                                const Icon = STATUS_ICONS[status] ?? Check;

                                return (
                                    <DropdownMenuItem
                                        key={status}
                                        onClick={() =>
                                            onStatusAction(order, status)
                                        }
                                    >
                                        <Icon />
                                        {tx(STATUS_ACTION_LABELS[status])}
                                    </DropdownMenuItem>
                                );
                            })
                        )}
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                        variant="destructive"
                        disabled={!cancelAllowed}
                        title={
                            !cancelAllowed
                                ? "Only pending cash-on-delivery orders can be cancelled"
                                : undefined
                        }
                        onClick={() => onCancelOrder(order)}
                    >
                        <X />
                        {tx("Cancel order")}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};

const DeliveryCell = ({ order }) => {
    const tx = useAdminTranslation();
    const { language } = useLanguage();
    if (isScheduledOrder(order)) {
        return (
            <>
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <CalendarDays className="size-3.5 shrink-0 text-primary" />
                    {new Date(order.scheduledFor).toLocaleDateString(
                        language === "ar" ? "ar-KW" : "en-US",
                        {
                            timeZone: "Asia/Kuwait",
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                        },
                    )}
                </div>

                {order.scheduledTimeSlot && (
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-foreground">
                        <Clock className="size-3 shrink-0 text-primary" />
                        {formatTimeSlot(order.scheduledTimeSlot, language)}
                    </div>
                )}

                <div className="mt-0.5 text-xs text-muted-foreground">
                    {tx("Scheduled")}
                    {order.shippingAddress?.zipCode
                        ? ` · ${order.shippingAddress.zipCode}`
                        : ""}
                </div>
            </>
        );
    }

    return (
        <>
            <div className="flex items-center gap-1.5 font-medium text-foreground">
                <Zap className="size-3.5 text-muted-foreground" />
                {tx("As soon as possible")}
            </div>

            <div className="text-xs text-muted-foreground">
                {order.shippingAddress?.governorate}
                {order.shippingAddress?.zipCode
                    ? ` · ${order.shippingAddress.zipCode}`
                    : ""}
            </div>
        </>
    );
};

const OrdersList = () => {
    const tx = useAdminTranslation();
    const { language } = useLanguage();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");
    const [statusAction, setStatusAction] = useState(null);
    const queryClient = useQueryClient();

    const { data, isLoading, isError, refetch } = useGet({
        url: `/admin/orders`,
        queryKey: ["admin-orders"],
        retry: false,
    });

    const orders = useMemo(() => data?.data ?? [], [data]);

    const activeFilter =
        STATUS_TABS.find((tab) => tab.path === pathname)?.key ?? "all";

    const counts = useMemo(() => {
        const next = { all: orders.length };

        for (const status of Object.keys(STATUS_LABELS)) {
            next[status] = orders.filter(
                (order) => order.orderStatus === status,
            ).length;
        }

        return next;
    }, [orders]);

    const visibleOrders = useMemo(() => {
        const query = search.trim().toLowerCase();

        const filtered = orders.filter((order) => {
            if (activeFilter !== "all" && order.orderStatus !== activeFilter) {
                return false;
            }

            if (!query) {
                return true;
            }

            return [
                order.orderNumber,
                order.user?.username,
                order.user?.email,
                order.shippingAddress?.fullName,
                order.shippingAddress?.phone,
                order.shippingAddress?.zipCode,
            ].some((value) =>
                String(value ?? "").toLowerCase().includes(query),
            );
        });

        const sorted = [...filtered];

        switch (sort) {
            case "oldest":
                sorted.sort(
                    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
                );
                break;
            case "delivery-date":
                // Scheduled orders first (soonest date + time slot first,
                // because scheduledFor includes the slot start time),
                // "order now" orders after them (newest first).
                sorted.sort((a, b) => {
                    const aScheduled = isScheduledOrder(a);
                    const bScheduled = isScheduledOrder(b);

                    if (aScheduled && bScheduled) {
                        return (
                            new Date(a.scheduledFor) -
                            new Date(b.scheduledFor)
                        );
                    }

                    if (aScheduled) return -1;
                    if (bScheduled) return 1;

                    return new Date(b.createdAt) - new Date(a.createdAt);
                });
                break;
            case "total-high":
                sorted.sort((a, b) => b.totalPrice - a.totalPrice);
                break;
            case "total-low":
                sorted.sort((a, b) => a.totalPrice - b.totalPrice);
                break;
            default:
                sorted.sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
                );
        }

        return sorted;
    }, [orders, activeFilter, search, sort]);

    const { mutate: updateStatus, isPending: isUpdating } = useMutation({
        mutationFn: async ({ orderId, status }) => {
            const response = await api.patch(
                `/admin/orders/${orderId}/status`,
                { status },
            );

            return response.data;
        },
        onSuccess: (response) => {
            toast.success(tx(response?.message || "Order status updated"));

            setStatusAction(null);
            queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
            queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
        },
        onError: (error) => {
            toast.error(
                tx(
                    error?.response?.data?.message ||
                        "Unable to update order status",
                ),
            );

            setStatusAction(null);
        },
    });

    if (isLoading) {
        return (
            <div className="flex min-h-60 items-center justify-center">
                <Loader2 className="size-7 animate-spin text-primary" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-2xl border bg-background p-10 text-center">
                <h2 className="text-lg font-bold text-foreground">
                    {tx("Failed to load orders")}
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                    {tx("Something went wrong while fetching orders.")}
                </p>

                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => refetch()}
                >
                    {tx("Try again")}
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    {tx("Orders")}
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    {tx("View and manage customer orders, statuses, and payments.")}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {STATS.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <button
                            key={stat.key}
                            type="button"
                            onClick={() => navigate(stat.path)}
                            className={`rounded-2xl border bg-background p-5 text-left transition-colors hover:bg-muted/50 ${
                                activeFilter === stat.key
                                    ? "border-primary ring-1 ring-primary"
                                    : ""
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">
                                    {tx(stat.label)}
                                </span>

                                <Icon className="size-4 text-muted-foreground" />
                            </div>

                            <p className="mt-2 text-2xl font-bold text-foreground">
                                {counts[stat.key] ?? 0}
                            </p>
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border bg-background p-5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={tx("Search by order number, customer, email, phone, or zip code...")}
                        className="h-11 rounded-xl pl-11 pr-4 text-[15px] shadow-none"
                    />
                </div>

                <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger className="h-11 w-full rounded-xl sm:w-56">
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        {SORT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {tx(option.label)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => (
                    <NavLink
                        key={tab.key}
                        to={tab.path}
                        end
                        className={({ isActive }) =>
                            `flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                                isActive
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`
                        }
                    >
                        {tx(tab.label)}

                        <span
                            className={`rounded-full px-1.5 py-0.5 text-xs ${
                                pathname === tab.path
                                    ? "bg-primary-foreground/20 text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                            }`}
                        >
                            {counts[tab.key] ?? 0}
                        </span>
                    </NavLink>
                ))}
            </div>

            {visibleOrders.length === 0 ? (
                <div className="rounded-2xl border bg-background p-10 text-center">
                    <h2 className="text-lg font-bold text-foreground">
                        {tx(orders.length === 0 ? "No orders yet" : "No results")}
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {orders.length === 0
                            ? tx("Orders placed by customers will appear here.")
                            : tx("No orders match your search or filter.")}
                    </p>

                    {orders.length > 0 && search && (
                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => setSearch("")}
                        >
                            {tx("Clear search")}
                        </Button>
                    )}
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-card">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-12 px-5">
                                        {tx("Order")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Customer")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Delivery")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Status")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Payment method")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Total")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5 text-right">
                                        {tx("Actions")}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {visibleOrders.map((order) => (
                                    <TableRow
                                        key={order._id}
                                        className="cursor-pointer"
                                        onClick={() =>
                                            navigate(
                                                `/admin/orders/${order._id}`,
                                            )
                                        }
                                    >
                                        <TableCell className="px-5 py-4">
                                            <div className="font-medium text-foreground">
                                                #{order.orderNumber}
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                {`${tx("Placed")} ${new Date(order.createdAt).toLocaleDateString(language === "ar" ? "ar-KW" : "en-US", { year: "numeric", month: "short", day: "numeric" })}`}
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <div className="font-medium text-foreground">
                                                {order.shippingAddress
                                                    ?.fullName ||
                                                    order.user?.username}
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                {order.user?.email}
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <DeliveryCell order={order} />
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <Badge
                                                className={getStatusClass(
                                                    order.orderStatus,
                                                )}
                                            >
                                                {tx(STATUS_LABELS[
                                                    order.orderStatus
                                                ] ?? order.orderStatus)}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <div className="font-medium text-foreground">
                                                {order.paymentMethod === "online"
                                                    ? order.gatewayPaymentMethod ||
                                                      tx("Online")
                                                    : tx("Cash on delivery")}
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                {tx(formatPaymentStatus(
                                                    order.paymentStatus,
                                                ))}
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-5 py-4 font-medium text-foreground">
                                            {formatPrice(order.totalPrice)}
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <Actions
                                                order={order}
                                                onStatusAction={(target, status) =>
                                                    setStatusAction({
                                                        order: target,
                                                        status,
                                                    })
                                                }
                                                onCancelOrder={(target) =>
                                                    setStatusAction({
                                                        order: target,
                                                        status: "cancelled",
                                                    })
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            )}

            <AlertDialog
                open={Boolean(statusAction)}
                onOpenChange={(open) => {
                    if (!open && !isUpdating) {
                        setStatusAction(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {statusAction?.status === "cancelled"
                                ? tx("Cancel this order?")
                                : tx("Update order status?")}
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            {statusAction?.status === "cancelled" ? (
                                <>
                                    {tx("You are about to cancel order")}{" "}
                                    <span className="font-medium text-foreground">
                                        #{statusAction?.order?.orderNumber}
                                    </span>
                                    . {tx("The reserved cake stock will be restored and the customer will see the order as cancelled. This cannot be undone.")}
                                </>
                            ) : (
                                <>
                                    {tx("Mark order")}{" "}
                                    <span className="font-medium text-foreground">
                                        #{statusAction?.order?.orderNumber}
                                    </span>{" "}
                                    {tx("as")}{" "}
                                    <span className="font-medium text-foreground">
                                        {
                                            STATUS_LABELS[
                                                statusAction?.status
                                                ]
                                        }
                                    </span>
                                    ?{" "}
                                    {isScheduledOrder(statusAction?.order) &&
                                    statusAction?.status !== "cancelled"
                                        ? `${tx("This order is scheduled for")} ${formatScheduleText(statusAction.order, language)}. `
                                        : ""}
                                    {statusAction?.status === "delivered"
                                        ? statusAction?.order
                                              ?.paymentMethod ===
                                          "cash_on_delivery"
                                            ? `${tx("The delivery date will be recorded and the payment status will be marked as paid.")} `
                                            : `${tx("The delivery date will be recorded.")} `
                                        : ""}
                                    {tx("The customer will see the updated status when tracking their order.")}
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isUpdating}>
                            {tx("Go back")}
                        </AlertDialogCancel>

                        <AlertDialogAction
                            disabled={isUpdating}
                            onClick={(event) => {
                                event.preventDefault();
                                updateStatus({
                                    orderId: statusAction.order._id,
                                    status: statusAction.status,
                                });
                            }}
                        >
                            {isUpdating
                                ? tx("Updating...")
                                : statusAction?.status === "cancelled"
                                  ? tx("Yes, cancel order")
                                  : tx("Update status")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default OrdersList;