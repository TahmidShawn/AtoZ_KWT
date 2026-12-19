// // import { useState } from "react";
// // import { Link, useParams } from "react-router";
// // import { useMutation, useQueryClient } from "@tanstack/react-query";
// // import {
// //     ArrowLeft,
// //     Check,
// //     CheckCircle2,
// //     CreditCard,
// //     Loader2,
// //     MapPin,
// //     Package,
// //     Pencil,
// //     Truck,
// //     User,
// //     XCircle,
// // } from "lucide-react";
// // import { toast } from "sonner";

// // import api from "@/api/axios";

// // import { Badge } from "@/components/ui/badge";
// // import { Button } from "@/components/ui/button";
// // import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// // import { Separator } from "@/components/ui/separator";
// // import { Textarea } from "@/components/ui/textarea";
// // import {
// //     Dialog,
// //     DialogContent,
// //     DialogDescription,
// //     DialogFooter,
// //     DialogHeader,
// //     DialogTitle,
// // } from "@/components/ui/dialog";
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
// // import usePatch from "@/hooks/usePatch";
// // import { buildTrackingSteps, getStatusClass } from "@/utils/orderStatus";
// // import {
// //     STATUS_ACTION_LABELS,
// //     STATUS_LABELS,
// //     canCancelOrder,
// //     formatPaymentStatus,
// //     formatPrice,
// //     getNextStatuses,
// //     isAwaitingOnlinePayment,
// // } from "@/utils/adminOrder";

// // const STATUS_ICONS = {
// //     confirmed: Check,
// //     out_for_delivery: Truck,
// //     delivered: CheckCircle2,
// // };

// // const StatusBadge = ({ status }) => (
// //     <Badge className={getStatusClass(status)}>
// //         {STATUS_LABELS[status] ?? status}
// //     </Badge>
// // );

// // const StatusTimeline = ({ order }) => {
// //     const history = order?.statusHistory ?? [];

// //     return (
// //         <Card className="rounded-2xl border bg-background shadow-none">
// //             <CardHeader className="px-5 py-4 sm:px-6">
// //                 <CardTitle className="text-lg">Status history</CardTitle>
// //             </CardHeader>

// //             <CardContent className="px-5 pb-5 sm:pb-6">
// //                 <div className="space-y-0">
// //                     {history.map((entry, index) => {
// //                         const enabled = index === history.length - 1;

// //                         return (
// //                             <div
// //                                 key={index}
// //                                 className="flex flex-col gap-3"
// //                                 style={{ paddingTop: index === 0 ? "6px" : "0" }}
// //                             >
// //                                 <div className="flex items-center gap-3">
// //                                     <div
// //                                         className={`flex size-8 shrink-0 items-center justify-center rounded-full ${enabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
// //                                     >
// //                                         {enabled ? (
// //                                             <div className="relative flex size-4">
// //                                                 <div className="absolute inline-flex size-full rounded-full bg-primary/20 animate-ping" />
// //                                                 <div className="relative inline-flex size-4 rounded-full bg-primary" />
// //                                             </div>
// //                                         ) : (
// //                                             <div className="size-2 rounded-full bg-current opacity-60" />
// //                                         )}
// //                                     </div>

// //                                     <div className="flex flex-col gap-1">
// //                                         <StatusBadge status={entry?.status} />

// //                                         <p className="text-xs text-muted-foreground">
// //                                             {entry?.note || "No notes"}
// //                                         </p>
// //                                     </div>
// //                                 </div>

// //                                 {index < history.length - 1 && (
// //                                     <div className="ml-11 mt-2 h-0.5 w-16 rounded bg-border sm:w-24" />
// //                                 )}
// //                             </div>
// //                         );
// //                     })}

// //                     {history.length === 0 && (
// //                         <p className="text-sm text-muted-foreground">
// //                             No status history yet
// //                         </p>
// //                     )}
// //                 </div>
// //             </CardContent>
// //         </Card>
// //     );
// // };


// // const OrderActionsCard = ({ order, isUpdating, onAskStatus }) => {
// //     const nextStatuses = getNextStatuses(order);
// //     const changeable = nextStatuses.filter((status) => status !== "cancelled");
// //     const cancelAllowed = canCancelOrder(order);
// //     const awaitingPayment = isAwaitingOnlinePayment(order);
// //     const isFinal = nextStatuses.length === 0 && !awaitingPayment;

// //     return (
// //         <Card className="rounded-2xl border bg-background shadow-none">
// //             <CardHeader className="px-5 py-4 sm:px-6">
// //                 <CardTitle className="text-lg">Manage order</CardTitle>
// //             </CardHeader>

// //             <CardContent className="space-y-5 px-5 pb-5 sm:pb-6">
// //                 {awaitingPayment && (
// //                     <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
// //                         Awaiting online payment — status actions unlock after
// //                         the customer pays. The order stays here so it can be
// //                         confirmed once payment arrives.
// //                     </div>
// //                 )}
// //                 <div className="flex flex-wrap items-start justify-between gap-4">
// //                     <div className="space-y-1.5">
// //                         <p className="text-sm font-medium text-foreground">
// //                             Current status
// //                         </p>

// //                         <div>
// //                             <StatusBadge status={order.orderStatus} />
// //                         </div>

// //                         <p className="text-xs text-muted-foreground">
// //                             {isFinal
// //                                 ? "This order is finalized and can no longer change status."
// //                                 : "Update the status as you process this order. The customer sees the same status when tracking."}
// //                         </p>
// //                     </div>

// //                     <div className="flex flex-wrap items-center gap-2">
// //                         {changeable.map((status) => {
// //                             const Icon = STATUS_ICONS[status] ?? Check;

// //                             return (
// //                                 <Button
// //                                     key={status}
// //                                     variant={
// //                                         status === "delivered"
// //                                             ? "default"
// //                                             : "outline"
// //                                     }
// //                                     className="rounded-xl"
// //                                     disabled={isUpdating}
// //                                     onClick={() => onAskStatus(status)}
// //                                 >
// //                                     <Icon className="mr-2 size-4" />
// //                                     {STATUS_ACTION_LABELS[status]}
// //                                 </Button>
// //                             );
// //                         })}

// //                         <Button
// //                             variant="outline"
// //                             className="rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
// //                             disabled={!cancelAllowed || isUpdating}
// //                             onClick={() => onAskStatus("cancelled")}
// //                         >
// //                             <XCircle className="mr-2 size-4" />
// //                             Cancel order
// //                         </Button>
// //                     </div>
// //                 </div>

// //                 {!cancelAllowed && !isFinal && (
// //                     <p className="text-xs text-muted-foreground">
// //                         Only pending cash-on-delivery orders can be cancelled.
// //                     </p>
// //                 )}
// //             </CardContent>
// //         </Card>
// //     );
// // };


// // const AdminNotesCard = ({ order, orderId, onSaved }) => {
// //     const [open, setOpen] = useState(false);
// //     const [notes, setNotes] = useState(order.adminNotes ?? "");

// //     const { mutate: saveNotes, isPending: isSaving } = usePatch({
// //         url: `/admin/orders/${orderId}/notes`,
// //     });

// //     const handleOpen = () => {
// //         setNotes(order.adminNotes ?? "");
// //         setOpen(true);
// //     };

// //     const handleSave = () => {
// //         saveNotes(
// //             { adminNotes: notes },
// //             {
// //                 onSuccess: (response) => {
// //                     toast.success(response?.message || "Notes saved");
// //                     setOpen(false);
// //                     onSaved();
// //                 },
// //                 onError: (error) => {
// //                     toast.error(
// //                         error?.response?.data?.message ||
// //                             "Unable to save notes",
// //                     );
// //                 },
// //             },
// //         );
// //     };

// //     return (
// //         <Card className="rounded-2xl border bg-background shadow-none">
// //             <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 py-4 sm:px-6">
// //                 <CardTitle className="text-lg">Admin notes</CardTitle>

// //                 <Button
// //                     variant="outline"
// //                     size="sm"
// //                     className="rounded-xl"
// //                     onClick={handleOpen}
// //                 >
// //                     <Pencil className="mr-1.5 size-4" />
// //                     {order.adminNotes ? "Edit note" : "Add note"}
// //                 </Button>
// //             </CardHeader>

// //             <CardContent className="px-5 pb-5 sm:pb-6">
// //                 {order.adminNotes ? (
// //                     <p className="text-sm whitespace-pre-line text-muted-foreground">
// //                         {order.adminNotes}
// //                     </p>
// //                 ) : (
// //                     <p className="text-sm text-muted-foreground">
// //                         No notes yet. Notes are internal and only visible to
// //                         admins.
// //                     </p>
// //                 )}
// //             </CardContent>

// //             <Dialog
// //                 open={open}
// //                 onOpenChange={(nextOpen) => {
// //                     if (!nextOpen && !isSaving) {
// //                         setOpen(false);
// //                     }
// //                 }}
// //             >
// //                 <DialogContent className="sm:max-w-lg">
// //                     <DialogHeader>
// //                         <DialogTitle>
// //                             {order.adminNotes
// //                                 ? "Edit admin note"
// //                                 : "Add admin note"}
// //                         </DialogTitle>

// //                         <DialogDescription>
// //                             Internal note for this order. Only visible to
// //                             admins.
// //                         </DialogDescription>
// //                     </DialogHeader>

// //                     <Textarea
// //                         value={notes}
// //                         onChange={(event) => setNotes(event.target.value)}
// //                         rows={5}
// //                         maxLength={1000}
// //                         placeholder="e.g. Customer requested delivery after 6pm"
// //                     />

// //                     <DialogFooter>
// //                         <Button
// //                             variant="outline"
// //                             onClick={() => setOpen(false)}
// //                             disabled={isSaving}
// //                         >
// //                             Cancel
// //                         </Button>

// //                         <Button onClick={handleSave} disabled={isSaving}>
// //                             {isSaving && (
// //                                 <Loader2 className="mr-2 size-4 animate-spin" />
// //                             )}
// //                             Save note
// //                         </Button>
// //                     </DialogFooter>
// //                 </DialogContent>
// //             </Dialog>
// //         </Card>
// //     );
// // };


// // const OrderDetails = () => {
// //     const { orderId } = useParams();
// //     const queryClient = useQueryClient();
// //     const [statusConfirm, setStatusConfirm] = useState(null);

// //     const {
// //         data: orderResponse,
// //         isLoading,
// //         isError,
// //     } = useGet({
// //         url: `/admin/orders/${orderId}`,
// //         queryKey: ["admin-order", orderId],
// //         enabled: Boolean(orderId),
// //         retry: false,
// //     });

// //     const order = orderResponse?.data;

// //     const invalidateOrderQueries = () => {
// //         queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
// //         queryClient.invalidateQueries({ queryKey: ["admin-order", orderId] });
// //     };

// //     const { mutate: updateStatus, isPending: isUpdatingStatus } = useMutation({
// //         mutationFn: async (newStatus) => {
// //             const response = await api.patch(
// //                 `/admin/orders/${orderId}/status`,
// //                 { status: newStatus },
// //             );

// //             return response.data;
// //         },
// //         onSuccess: (response) => {
// //             toast.success(response?.message || "Status updated successfully");

// //             setStatusConfirm(null);
// //             invalidateOrderQueries();
// //         },
// //         onError: (error) => {
// //             toast.error(
// //                 error?.response?.data?.message || "Unable to update status",
// //             );

// //             setStatusConfirm(null);
// //         },
// //     });

// //     if (isLoading) {
// //         return (
// //             <div className="flex min-h-60 items-center justify-center">
// //                 <Loader2 className="size-7 animate-spin text-primary" />
// //             </div>
// //         );
// //     }

// //     if (isError || !order) {
// //         return (
// //             <div className="space-y-6">
// //                 <Button
// //                     asChild
// //                     variant="ghost"
// //                     className="-ml-3 rounded-xl text-muted-foreground"
// //                 >
// //                     <Link to="/admin/orders">
// //                         <ArrowLeft className="mr-2 size-4" />
// //                         Back to orders
// //                     </Link>
// //                 </Button>

// //                 <div className="rounded-2xl border bg-background p-10 text-center">
// //                     <h2 className="text-lg font-bold text-foreground">
// //                         Order not found
// //                     </h2>

// //                     <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
// //                         This order could not be found. It may have been removed.
// //                     </p>
// //                 </div>
// //             </div>
// //         );
// //     }

// //     const shipping = order.shippingAddress ?? {};
// //     const items = order.items ?? [];
// //     const addOns = order.addOns ?? [];
// //     const trackingSteps = buildTrackingSteps(order, "en");
// //     const customerName = shipping.fullName || order.user?.username;


// //     return (
// //         <div className="space-y-6">
            
// //             <div>
// //                 <Button
// //                     asChild
// //                     variant="ghost"
// //                     className="-ml-3 mb-4 rounded-xl text-muted-foreground"
// //                 >
// //                     <Link to="/admin/orders">
// //                         <ArrowLeft className="mr-2 size-4" />
// //                         Back to orders
// //                     </Link>
// //                 </Button>

// //                 <div className="flex flex-wrap items-center justify-between gap-3">
// //                     <div>
// //                         <p className="mb-1 text-sm font-semibold text-primary">
// //                             Orders
// //                         </p>

// //                         <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
// //                             {`Order #${order.orderNumber}`}
// //                         </h1>

// //                         <p className="mt-2 text-sm text-muted-foreground">
// //                             {`Placed on ${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
// //                         </p>
// //                     </div>

// //                     <StatusBadge status={order.orderStatus} />
// //                 </div>
// //             </div>

            
// //             <OrderActionsCard
// //                 order={order}
// //                 isUpdating={isUpdatingStatus}
// //                 onAskStatus={setStatusConfirm}
// //             />

            
// //             <Card className="rounded-2xl border bg-background shadow-none">
// //                 <CardHeader className="px-5 py-4 sm:px-6">
// //                     <CardTitle className="text-lg">
// //                         Fulfillment progress
// //                     </CardTitle>
// //                 </CardHeader>

// //                 <CardContent className="px-5 pb-5 sm:pb-6">
// //                     <div
// //                         className={`grid gap-3 ${trackingSteps.length > 1 ? "sm:grid-cols-4" : ""}`}
// //                     >
// //                         {trackingSteps.map((step) => {
// //                             const Icon = step.icon;
// //                             const isCancelled = step.key === "cancelled";
// //                             const isDone =
// //                                 Boolean(step.completed) ||
// //                                 Boolean(step.current);

// //                             return (
// //                                 <div
// //                                     key={step.key}
// //                                     className={`rounded-xl border p-4 ${
// //                                         step.current
// //                                             ? "border-primary bg-primary/5"
// //                                             : isDone
// //                                               ? "border-primary/40 bg-primary/[0.03]"
// //                                               : "border-border"
// //                                     }`}
// //                                 >
// //                                     <div className="flex items-center justify-between">
// //                                         <Icon
// //                                             className={`size-4 ${
// //                                                 isCancelled
// //                                                     ? "text-destructive"
// //                                                     : isDone
// //                                                       ? "text-primary"
// //                                                       : "text-muted-foreground"
// //                                             }`}
// //                                         />

// //                                         {isCancelled ? (
// //                                             <XCircle className="size-3.5 text-destructive" />
// //                                         ) : (
// //                                             isDone && (
// //                                                 <Check className="size-3.5 text-primary" />
// //                                             )
// //                                         )}
// //                                     </div>

// //                                     <p className="mt-2 text-sm font-medium text-foreground">
// //                                         {step.title}
// //                                     </p>

// //                                     <p className="mt-0.5 text-xs text-muted-foreground">
// //                                         {step.date ||
// //                                             (step.current
// //                                                 ? "In progress"
// //                                                 : isDone
// //                                                   ? "Completed"
// //                                                   : "Not started")}
// //                                     </p>
// //                                 </div>
// //                             );
// //                         })}
// //                     </div>
// //                 </CardContent>
// //             </Card>


            
// //             <div className="grid gap-6 lg:grid-cols-2">
// //                 <Card className="rounded-2xl border bg-background shadow-none">
// //                     <CardHeader className="px-5 py-4 sm:px-6">
// //                         <CardTitle className="flex items-center gap-2 text-lg">
// //                             <User className="size-4 text-muted-foreground" />
// //                             Customer & delivery
// //                         </CardTitle>
// //                     </CardHeader>

// //                     <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
// //                         <div>
// //                             <p className="text-xs text-muted-foreground">
// //                                 Customer
// //                             </p>

// //                             <p className="font-medium text-foreground">
// //                                 {customerName}
// //                             </p>

// //                             <p className="text-sm text-muted-foreground">
// //                                 {order.user?.email}
// //                             </p>

// //                             {shipping.phone && (
// //                                 <p className="text-sm text-muted-foreground">
// //                                     {shipping.phone}
// //                                 </p>
// //                             )}
// //                         </div>

// //                         <div>
// //                             <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
// //                                 <MapPin className="size-3.5" />
// //                                 Delivery address
// //                             </p>

// //                             <p className="mt-1 text-sm text-foreground">
// //                                 {[
// //                                     `Block ${shipping.block}`,
// //                                     `Street ${shipping.street}`,
// //                                     `Building ${shipping.building}`,
// //                                     shipping.floor
// //                                         ? `Floor ${shipping.floor}`
// //                                         : null,
// //                                     shipping.apartmentNo
// //                                         ? `Apt ${shipping.apartmentNo}`
// //                                         : null,
// //                                     shipping.area,
// //                                     shipping.governorate,
// //                                 ]
// //                                     .filter(Boolean)
// //                                     .join(", ")}
// //                             </p>

// //                             {shipping.notes && (
// //                                 <p className="mt-1 text-sm text-muted-foreground">
// //                                     {`Note: ${shipping.notes}`}
// //                                 </p>
// //                             )}
// //                         </div>
// //                     </CardContent>
// //                 </Card>


// //                 <Card className="rounded-2xl border bg-background shadow-none">
// //                     <CardHeader className="px-5 py-4 sm:px-6">
// //                         <CardTitle className="flex items-center gap-2 text-lg">
// //                             <CreditCard className="size-4 text-muted-foreground" />
// //                             Payment summary
// //                         </CardTitle>
// //                     </CardHeader>

// //                     <CardContent className="space-y-3 px-5 pb-5 sm:pb-6">
// //                         <div className="flex items-center justify-between text-sm">
// //                             <span className="text-muted-foreground">
// //                                 Method
// //                             </span>
// //                             <span className="font-medium text-foreground">
// //                                 {order.paymentMethod === "online"
// //                                     ? "Online payment"
// //                                     : "Cash on delivery"}
// //                             </span>
// //                         </div>

// //                         <div className="flex items-center justify-between text-sm">
// //                             <span className="text-muted-foreground">
// //                                 Payment status
// //                             </span>
// //                             <Badge
// //                                 className={
// //                                     order.paymentStatus === "paid"
// //                                         ? "bg-primary/10 text-primary"
// //                                         : order.paymentStatus === "failed"
// //                                           ? "bg-destructive/10 text-destructive"
// //                                           : "bg-amber-500/10 text-amber-600"
// //                                 }
// //                             >
// //                                 {formatPaymentStatus(order.paymentStatus)}
// //                             </Badge>
// //                         </div>

// //                         <Separator />

// //                         <div className="flex items-center justify-between text-sm">
// //                             <span className="text-muted-foreground">
// //                                 Subtotal
// //                             </span>
// //                             <span className="text-foreground">
// //                                 {formatPrice(order.subtotal)}
// //                             </span>
// //                         </div>

// //                         {Number(order.discount) > 0 && (
// //                             <div className="flex items-center justify-between text-sm">
// //                                 <span className="text-muted-foreground">
// //                                     Discount
// //                                 </span>
// //                                 <span className="text-primary">
// //                                     {`- ${formatPrice(order.discount)}`}
// //                                 </span>
// //                             </div>
// //                         )}

// //                         <div className="flex items-center justify-between text-sm">
// //                             <span className="text-muted-foreground">
// //                                 Delivery fee
// //                             </span>
// //                             <span className="text-foreground">
// //                                 {formatPrice(order.deliveryFee)}
// //                             </span>
// //                         </div>

// //                         <Separator />

// //                         <div className="flex items-center justify-between">
// //                             <span className="font-medium text-foreground">
// //                                 Total
// //                             </span>
// //                             <span className="text-lg font-bold text-foreground">
// //                                 {formatPrice(order.totalPrice)}
// //                             </span>
// //                         </div>
// //                     </CardContent>
// //                 </Card>
// //             </div>


            
// //             <StatusTimeline order={order} />

            
// //             <Card className="rounded-2xl border bg-background shadow-none">
// //                 <CardHeader className="px-5 py-4 sm:px-6">
// //                     <CardTitle className="flex items-center gap-2 text-lg">
// //                         <Package className="size-4 text-muted-foreground" />
// //                         {`Items (${items.length + addOns.length})`}
// //                     </CardTitle>
// //                 </CardHeader>

// //                 <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
// //                     {items.length === 0 && addOns.length === 0 && (
// //                         <p className="text-sm text-muted-foreground">
// //                             This order has no items.
// //                         </p>
// //                     )}

// //                     {items.map((item) => (
// //                         <div
// //                             key={item._id ?? `${item.cake}-${item.name.en}`}
// //                             className="flex gap-4 border-b border-border pb-4 last:border-0"
// //                         >
// //                             <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
// //                                 <Package className="size-6 text-muted-foreground" />
// //                             </div>

// //                             <div className="min-w-0 flex-1">
// //                                 <div className="flex flex-wrap items-start justify-between gap-2">
// //                                     <div>
// //                                         <p className="font-semibold text-foreground">
// //                                             {item.name.en}
// //                                         </p>

// //                                         <p className="text-sm text-muted-foreground">
// //                                             {`Quantity: ${item.quantity}`}
// //                                         </p>

// //                                         {item.specialInstructions && (
// //                                             <p className="text-sm text-muted-foreground">
// //                                                 {`Instructions: ${item.specialInstructions}`}
// //                                             </p>
// //                                         )}
// //                                     </div>

// //                                     <p className="font-semibold text-foreground">
// //                                         {formatPrice(item.totalPrice)}
// //                                     </p>
// //                                 </div>
// //                             </div>
// //                         </div>
// //                     ))}


// //                     {addOns.map((item) => (
// //                         <div
// //                             key={item._id ?? `${item.addOn}-${item.name.en}`}
// //                             className="flex gap-4 border-b border-border pb-4 last:border-0"
// //                         >
// //                             <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
// //                                 <Package className="size-6 text-muted-foreground" />
// //                             </div>

// //                             <div className="min-w-0 flex-1">
// //                                 <div className="flex flex-wrap items-start justify-between gap-2">
// //                                     <div>
// //                                         <p className="font-semibold text-foreground">
// //                                             {item.name.en}
// //                                         </p>

// //                                         <p className="text-sm text-muted-foreground">
// //                                             {`Quantity: ${item.quantity}`}
// //                                         </p>

// //                                         {item.specialInstructions && (
// //                                             <p className="text-sm text-muted-foreground">
// //                                                 {`Instructions: ${item.specialInstructions}`}
// //                                             </p>
// //                                         )}
// //                                     </div>

// //                                     <p className="font-semibold text-foreground">
// //                                         {formatPrice(item.totalPrice)}
// //                                     </p>
// //                                 </div>
// //                             </div>
// //                         </div>
// //                     ))}
// //                 </CardContent>
// //             </Card>

            
// //             <AdminNotesCard
// //                 order={order}
// //                 orderId={orderId}
// //                 onSaved={invalidateOrderQueries}
// //             />

            
// //             <AlertDialog
// //                 open={Boolean(statusConfirm)}
// //                 onOpenChange={(open) => {
// //                     if (!open && !isUpdatingStatus) {
// //                         setStatusConfirm(null);
// //                     }
// //                 }}
// //             >
// //                 <AlertDialogContent>
// //                     <AlertDialogHeader>
// //                         <AlertDialogTitle>
// //                             {statusConfirm === "cancelled"
// //                                 ? "Cancel this order?"
// //                                 : "Update order status?"}
// //                         </AlertDialogTitle>

// //                         <AlertDialogDescription>
// //                             {statusConfirm === "cancelled" ? (
// //                                 <>
// //                                     You are about to cancel order{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         #{order.orderNumber}
// //                                     </span>{" "}
// //                                     for{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         {customerName}
// //                                     </span>
// //                                     . The reserved cake stock will be restored
// //                                     and the customer will see the order as
// //                                     cancelled. This cannot be undone.
// //                                 </>
// //                             ) : (
// //                                 <>
// //                                     Mark order{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         #{order.orderNumber}
// //                                     </span>{" "}
// //                                     as{" "}
// //                                     <span className="font-medium text-foreground">
// //                                         {STATUS_LABELS[statusConfirm]}
// //                                     </span>
// //                                     ?{" "}
// //                                     {statusConfirm === "delivered"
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
// //                         <AlertDialogCancel disabled={isUpdatingStatus}>
// //                             Go back
// //                         </AlertDialogCancel>

// //                         <AlertDialogAction
// //                             disabled={isUpdatingStatus}
// //                             onClick={(event) => {
// //                                 event.preventDefault();
// //                                 updateStatus(statusConfirm);
// //                             }}
// //                         >
// //                             {isUpdatingStatus
// //                                 ? "Updating..."
// //                                 : statusConfirm === "cancelled"
// //                                   ? "Yes, cancel order"
// //                                   : "Update status"}
// //                         </AlertDialogAction>
// //                     </AlertDialogFooter>
// //                 </AlertDialogContent>
// //             </AlertDialog>
// //         </div>
// //     );
// // };

// // export default OrderDetails;

// import { useState } from "react";
// import { Link, useParams } from "react-router";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//     ArrowLeft,
//     CalendarDays,
//     Check,
//     CheckCircle2,
//     CreditCard,
//     Loader2,
//     MapPin,
//     Package,
//     Pencil,
//     Truck,
//     User,
//     XCircle,
//     Zap,
// } from "lucide-react";
// import { toast } from "sonner";

// import api from "@/api/axios";

// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
// import { Textarea } from "@/components/ui/textarea";
// import {
//     Dialog,
//     DialogContent,
//     DialogDescription,
//     DialogFooter,
//     DialogHeader,
//     DialogTitle,
// } from "@/components/ui/dialog";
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
// import usePatch from "@/hooks/usePatch";
// import { buildTrackingSteps, getStatusClass } from "@/utils/orderStatus";
// import {
//     STATUS_ACTION_LABELS,
//     STATUS_LABELS,
//     canCancelOrder,
//     formatPaymentStatus,
//     formatPrice,
//     getNextStatuses,
//     isAwaitingOnlinePayment,
// } from "@/utils/adminOrder";

// const STATUS_ICONS = {
//     confirmed: Check,
//     out_for_delivery: Truck,
//     delivered: CheckCircle2,
// };

// // scheduledFor is stored as Kuwait midnight, so always format it in
// // Kuwait time. Otherwise admins in other timezones could see the wrong day.
// const formatScheduledDate = (value) =>
//     value
//         ? new Date(value).toLocaleDateString("en-US", {
//               timeZone: "Asia/Kuwait",
//               weekday: "long",
//               year: "numeric",
//               month: "long",
//               day: "numeric",
//           })
//         : "";

// const isScheduledOrder = (order) =>
//     order?.deliveryType === "scheduled" && Boolean(order?.scheduledFor);

// const StatusBadge = ({ status }) => (
//     <Badge className={getStatusClass(status)}>
//         {STATUS_LABELS[status] ?? status}
//     </Badge>
// );

// const StatusTimeline = ({ order }) => {
//     const history = order?.statusHistory ?? [];

//     return (
//         <Card className="rounded-2xl border bg-background shadow-none">
//             <CardHeader className="px-5 py-4 sm:px-6">
//                 <CardTitle className="text-lg">Status history</CardTitle>
//             </CardHeader>

//             <CardContent className="px-5 pb-5 sm:pb-6">
//                 <div className="space-y-0">
//                     {history.map((entry, index) => {
//                         const enabled = index === history.length - 1;

//                         return (
//                             <div
//                                 key={index}
//                                 className="flex flex-col gap-3"
//                                 style={{ paddingTop: index === 0 ? "6px" : "0" }}
//                             >
//                                 <div className="flex items-center gap-3">
//                                     <div
//                                         className={`flex size-8 shrink-0 items-center justify-center rounded-full ${enabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
//                                     >
//                                         {enabled ? (
//                                             <div className="relative flex size-4">
//                                                 <div className="absolute inline-flex size-full rounded-full bg-primary/20 animate-ping" />
//                                                 <div className="relative inline-flex size-4 rounded-full bg-primary" />
//                                             </div>
//                                         ) : (
//                                             <div className="size-2 rounded-full bg-current opacity-60" />
//                                         )}
//                                     </div>

//                                     <div className="flex flex-col gap-1">
//                                         <StatusBadge status={entry?.status} />

//                                         <p className="text-xs text-muted-foreground">
//                                             {entry?.note || "No notes"}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 {index < history.length - 1 && (
//                                     <div className="ml-11 mt-2 h-0.5 w-16 rounded bg-border sm:w-24" />
//                                 )}
//                             </div>
//                         );
//                     })}

//                     {history.length === 0 && (
//                         <p className="text-sm text-muted-foreground">
//                             No status history yet
//                         </p>
//                     )}
//                 </div>
//             </CardContent>
//         </Card>
//     );
// };

// const OrderActionsCard = ({ order, isUpdating, onAskStatus }) => {
//     const nextStatuses = getNextStatuses(order);
//     const changeable = nextStatuses.filter((status) => status !== "cancelled");
//     const cancelAllowed = canCancelOrder(order);
//     const awaitingPayment = isAwaitingOnlinePayment(order);
//     const isFinal = nextStatuses.length === 0 && !awaitingPayment;

//     return (
//         <Card className="rounded-2xl border bg-background shadow-none">
//             <CardHeader className="px-5 py-4 sm:px-6">
//                 <CardTitle className="text-lg">Manage order</CardTitle>
//             </CardHeader>

//             <CardContent className="space-y-5 px-5 pb-5 sm:pb-6">
//                 {awaitingPayment && (
//                     <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
//                         Awaiting online payment — status actions unlock after
//                         the customer pays. The order stays here so it can be
//                         confirmed once payment arrives.
//                     </div>
//                 )}
//                 <div className="flex flex-wrap items-start justify-between gap-4">
//                     <div className="space-y-1.5">
//                         <p className="text-sm font-medium text-foreground">
//                             Current status
//                         </p>

//                         <div>
//                             <StatusBadge status={order.orderStatus} />
//                         </div>

//                         <p className="text-xs text-muted-foreground">
//                             {isFinal
//                                 ? "This order is finalized and can no longer change status."
//                                 : "Update the status as you process this order. The customer sees the same status when tracking."}
//                         </p>
//                     </div>

//                     <div className="flex flex-wrap items-center gap-2">
//                         {changeable.map((status) => {
//                             const Icon = STATUS_ICONS[status] ?? Check;

//                             return (
//                                 <Button
//                                     key={status}
//                                     variant={
//                                         status === "delivered"
//                                             ? "default"
//                                             : "outline"
//                                     }
//                                     className="rounded-xl"
//                                     disabled={isUpdating}
//                                     onClick={() => onAskStatus(status)}
//                                 >
//                                     <Icon className="mr-2 size-4" />
//                                     {STATUS_ACTION_LABELS[status]}
//                                 </Button>
//                             );
//                         })}

//                         <Button
//                             variant="outline"
//                             className="rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
//                             disabled={!cancelAllowed || isUpdating}
//                             onClick={() => onAskStatus("cancelled")}
//                         >
//                             <XCircle className="mr-2 size-4" />
//                             Cancel order
//                         </Button>
//                     </div>
//                 </div>

//                 {!cancelAllowed && !isFinal && (
//                     <p className="text-xs text-muted-foreground">
//                         Only pending cash-on-delivery orders can be cancelled.
//                     </p>
//                 )}
//             </CardContent>
//         </Card>
//     );
// };

// const AdminNotesCard = ({ order, orderId, onSaved }) => {
//     const [open, setOpen] = useState(false);
//     const [notes, setNotes] = useState(order.adminNotes ?? "");

//     const { mutate: saveNotes, isPending: isSaving } = usePatch({
//         url: `/admin/orders/${orderId}/notes`,
//     });

//     const handleOpen = () => {
//         setNotes(order.adminNotes ?? "");
//         setOpen(true);
//     };

//     const handleSave = () => {
//         saveNotes(
//             { adminNotes: notes },
//             {
//                 onSuccess: (response) => {
//                     toast.success(response?.message || "Notes saved");
//                     setOpen(false);
//                     onSaved();
//                 },
//                 onError: (error) => {
//                     toast.error(
//                         error?.response?.data?.message ||
//                             "Unable to save notes",
//                     );
//                 },
//             },
//         );
//     };

//     return (
//         <Card className="rounded-2xl border bg-background shadow-none">
//             <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 py-4 sm:px-6">
//                 <CardTitle className="text-lg">Admin notes</CardTitle>

//                 <Button
//                     variant="outline"
//                     size="sm"
//                     className="rounded-xl"
//                     onClick={handleOpen}
//                 >
//                     <Pencil className="mr-1.5 size-4" />
//                     {order.adminNotes ? "Edit note" : "Add note"}
//                 </Button>
//             </CardHeader>

//             <CardContent className="px-5 pb-5 sm:pb-6">
//                 {order.adminNotes ? (
//                     <p className="text-sm whitespace-pre-line text-muted-foreground">
//                         {order.adminNotes}
//                     </p>
//                 ) : (
//                     <p className="text-sm text-muted-foreground">
//                         No notes yet. Notes are internal and only visible to
//                         admins.
//                     </p>
//                 )}
//             </CardContent>

//             <Dialog
//                 open={open}
//                 onOpenChange={(nextOpen) => {
//                     if (!nextOpen && !isSaving) {
//                         setOpen(false);
//                     }
//                 }}
//             >
//                 <DialogContent className="sm:max-w-lg">
//                     <DialogHeader>
//                         <DialogTitle>
//                             {order.adminNotes
//                                 ? "Edit admin note"
//                                 : "Add admin note"}
//                         </DialogTitle>

//                         <DialogDescription>
//                             Internal note for this order. Only visible to
//                             admins.
//                         </DialogDescription>
//                     </DialogHeader>

//                     <Textarea
//                         value={notes}
//                         onChange={(event) => setNotes(event.target.value)}
//                         rows={5}
//                         maxLength={1000}
//                         placeholder="e.g. Customer requested delivery after 6pm"
//                     />

//                     <DialogFooter>
//                         <Button
//                             variant="outline"
//                             onClick={() => setOpen(false)}
//                             disabled={isSaving}
//                         >
//                             Cancel
//                         </Button>

//                         <Button onClick={handleSave} disabled={isSaving}>
//                             {isSaving && (
//                                 <Loader2 className="mr-2 size-4 animate-spin" />
//                             )}
//                             Save note
//                         </Button>
//                     </DialogFooter>
//                 </DialogContent>
//             </Dialog>
//         </Card>
//     );
// };

// const OrderDetails = () => {
//     const { orderId } = useParams();
//     const queryClient = useQueryClient();
//     const [statusConfirm, setStatusConfirm] = useState(null);

//     const {
//         data: orderResponse,
//         isLoading,
//         isError,
//     } = useGet({
//         url: `/admin/orders/${orderId}`,
//         queryKey: ["admin-order", orderId],
//         enabled: Boolean(orderId),
//         retry: false,
//     });

//     const order = orderResponse?.data;

//     const invalidateOrderQueries = () => {
//         queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
//         queryClient.invalidateQueries({ queryKey: ["admin-order", orderId] });
//     };

//     const { mutate: updateStatus, isPending: isUpdatingStatus } = useMutation({
//         mutationFn: async (newStatus) => {
//             const response = await api.patch(
//                 `/admin/orders/${orderId}/status`,
//                 { status: newStatus },
//             );

//             return response.data;
//         },
//         onSuccess: (response) => {
//             toast.success(response?.message || "Status updated successfully");

//             setStatusConfirm(null);
//             invalidateOrderQueries();
//         },
//         onError: (error) => {
//             toast.error(
//                 error?.response?.data?.message || "Unable to update status",
//             );

//             setStatusConfirm(null);
//         },
//     });

//     if (isLoading) {
//         return (
//             <div className="flex min-h-60 items-center justify-center">
//                 <Loader2 className="size-7 animate-spin text-primary" />
//             </div>
//         );
//     }

//     if (isError || !order) {
//         return (
//             <div className="space-y-6">
//                 <Button
//                     asChild
//                     variant="ghost"
//                     className="-ml-3 rounded-xl text-muted-foreground"
//                 >
//                     <Link to="/admin/orders">
//                         <ArrowLeft className="mr-2 size-4" />
//                         Back to orders
//                     </Link>
//                 </Button>

//                 <div className="rounded-2xl border bg-background p-10 text-center">
//                     <h2 className="text-lg font-bold text-foreground">
//                         Order not found
//                     </h2>

//                     <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
//                         This order could not be found. It may have been removed.
//                     </p>
//                 </div>
//             </div>
//         );
//     }

//     const shipping = order.shippingAddress ?? {};
//     const items = order.items ?? [];
//     const addOns = order.addOns ?? [];
//     const trackingSteps = buildTrackingSteps(order, "en");
//     const customerName = shipping.fullName || order.user?.username;
//     const scheduled = isScheduledOrder(order);
//     const isFinalized =
//         order.orderStatus === "delivered" || order.orderStatus === "cancelled";

//     return (
//         <div className="space-y-6">
//             <div>
//                 <Button
//                     asChild
//                     variant="ghost"
//                     className="-ml-3 mb-4 rounded-xl text-muted-foreground"
//                 >
//                     <Link to="/admin/orders">
//                         <ArrowLeft className="mr-2 size-4" />
//                         Back to orders
//                     </Link>
//                 </Button>

//                 <div className="flex flex-wrap items-center justify-between gap-3">
//                     <div>
//                         <p className="mb-1 text-sm font-semibold text-primary">
//                             Orders
//                         </p>

//                         <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
//                             {`Order #${order.orderNumber}`}
//                         </h1>

//                         <p className="mt-2 text-sm text-muted-foreground">
//                             {`Placed on ${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
//                         </p>
//                     </div>

//                     <StatusBadge status={order.orderStatus} />
//                 </div>
//             </div>

//             {scheduled && !isFinalized && (
//                 <div className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-5 py-4">
//                     <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" />

//                     <div>
//                         <p className="text-sm font-semibold text-foreground">
//                             Scheduled delivery
//                         </p>

//                         <p className="mt-0.5 text-sm text-muted-foreground">
//                             {`The customer asked for this order to be delivered on ${formatScheduledDate(order.scheduledFor)}. Please prepare it for that date.`}
//                         </p>
//                     </div>
//                 </div>
//             )}

//             <OrderActionsCard
//                 order={order}
//                 isUpdating={isUpdatingStatus}
//                 onAskStatus={setStatusConfirm}
//             />

//             <Card className="rounded-2xl border bg-background shadow-none">
//                 <CardHeader className="px-5 py-4 sm:px-6">
//                     <CardTitle className="text-lg">
//                         Fulfillment progress
//                     </CardTitle>
//                 </CardHeader>

//                 <CardContent className="px-5 pb-5 sm:pb-6">
//                     <div
//                         className={`grid gap-3 ${trackingSteps.length > 1 ? "sm:grid-cols-4" : ""}`}
//                     >
//                         {trackingSteps.map((step) => {
//                             const Icon = step.icon;
//                             const isCancelled = step.key === "cancelled";
//                             const isDone =
//                                 Boolean(step.completed) ||
//                                 Boolean(step.current);

//                             return (
//                                 <div
//                                     key={step.key}
//                                     className={`rounded-xl border p-4 ${
//                                         step.current
//                                             ? "border-primary bg-primary/5"
//                                             : isDone
//                                               ? "border-primary/40 bg-primary/[0.03]"
//                                               : "border-border"
//                                     }`}
//                                 >
//                                     <div className="flex items-center justify-between">
//                                         <Icon
//                                             className={`size-4 ${
//                                                 isCancelled
//                                                     ? "text-destructive"
//                                                     : isDone
//                                                       ? "text-primary"
//                                                       : "text-muted-foreground"
//                                             }`}
//                                         />

//                                         {isCancelled ? (
//                                             <XCircle className="size-3.5 text-destructive" />
//                                         ) : (
//                                             isDone && (
//                                                 <Check className="size-3.5 text-primary" />
//                                             )
//                                         )}
//                                     </div>

//                                     <p className="mt-2 text-sm font-medium text-foreground">
//                                         {step.title}
//                                     </p>

//                                     <p className="mt-0.5 text-xs text-muted-foreground">
//                                         {step.date ||
//                                             (step.current
//                                                 ? "In progress"
//                                                 : isDone
//                                                   ? "Completed"
//                                                   : "Not started")}
//                                     </p>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </CardContent>
//             </Card>

//             <div className="grid gap-6 lg:grid-cols-2">
//                 <Card className="rounded-2xl border bg-background shadow-none">
//                     <CardHeader className="px-5 py-4 sm:px-6">
//                         <CardTitle className="flex items-center gap-2 text-lg">
//                             <User className="size-4 text-muted-foreground" />
//                             Customer & delivery
//                         </CardTitle>
//                     </CardHeader>

//                     <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
//                         <div>
//                             <p className="text-xs text-muted-foreground">
//                                 Customer
//                             </p>

//                             <p className="font-medium text-foreground">
//                                 {customerName}
//                             </p>

//                             <p className="text-sm text-muted-foreground">
//                                 {order.user?.email}
//                             </p>

//                             {shipping.phone && (
//                                 <p className="text-sm text-muted-foreground">
//                                     {shipping.phone}
//                                 </p>
//                             )}
//                         </div>

//                         <div>
//                             <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
//                                 {scheduled ? (
//                                     <CalendarDays className="size-3.5" />
//                                 ) : (
//                                     <Zap className="size-3.5" />
//                                 )}
//                                 Delivery time
//                             </p>

//                             {scheduled ? (
//                                 <>
//                                     <p className="mt-1 text-sm font-medium text-foreground">
//                                         {formatScheduledDate(
//                                             order.scheduledFor,
//                                         )}
//                                     </p>

//                                     <p className="text-xs text-muted-foreground">
//                                         Scheduled for later
//                                     </p>
//                                 </>
//                             ) : (
//                                 <>
//                                     <p className="mt-1 text-sm font-medium text-foreground">
//                                         As soon as possible
//                                     </p>

//                                     <p className="text-xs text-muted-foreground">
//                                         Ordered for now
//                                     </p>
//                                 </>
//                             )}
//                         </div>

//                         <div>
//                             <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
//                                 <MapPin className="size-3.5" />
//                                 Delivery address
//                             </p>

//                             <p className="mt-1 text-sm text-foreground">
//                                 {[
//                                     `Block ${shipping.block}`,
//                                     `Street ${shipping.street}`,
//                                     `Building ${shipping.building}`,
//                                     shipping.floor
//                                         ? `Floor ${shipping.floor}`
//                                         : null,
//                                     shipping.apartmentNo
//                                         ? `Apt ${shipping.apartmentNo}`
//                                         : null,
//                                     shipping.area,
//                                     shipping.governorate,
//                                     shipping.zipCode
//                                         ? `Zip ${shipping.zipCode}`
//                                         : null,
//                                 ]
//                                     .filter(Boolean)
//                                     .join(", ")}
//                             </p>

//                             {shipping.notes && (
//                                 <p className="mt-1 text-sm text-muted-foreground">
//                                     {`Note: ${shipping.notes}`}
//                                 </p>
//                             )}
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card className="rounded-2xl border bg-background shadow-none">
//                     <CardHeader className="px-5 py-4 sm:px-6">
//                         <CardTitle className="flex items-center gap-2 text-lg">
//                             <CreditCard className="size-4 text-muted-foreground" />
//                             Payment summary
//                         </CardTitle>
//                     </CardHeader>

//                     <CardContent className="space-y-3 px-5 pb-5 sm:pb-6">
//                         <div className="flex items-center justify-between text-sm">
//                             <span className="text-muted-foreground">
//                                 Method
//                             </span>
//                             <span className="font-medium text-foreground">
//                                 {order.paymentMethod === "online"
//                                     ? "Online payment"
//                                     : "Cash on delivery"}
//                             </span>
//                         </div>

//                         <div className="flex items-center justify-between text-sm">
//                             <span className="text-muted-foreground">
//                                 Payment status
//                             </span>
//                             <Badge
//                                 className={
//                                     order.paymentStatus === "paid"
//                                         ? "bg-primary/10 text-primary"
//                                         : order.paymentStatus === "failed"
//                                           ? "bg-destructive/10 text-destructive"
//                                           : "bg-amber-500/10 text-amber-600"
//                                 }
//                             >
//                                 {formatPaymentStatus(order.paymentStatus)}
//                             </Badge>
//                         </div>

//                         <Separator />

//                         <div className="flex items-center justify-between text-sm">
//                             <span className="text-muted-foreground">
//                                 Subtotal
//                             </span>
//                             <span className="text-foreground">
//                                 {formatPrice(order.subtotal)}
//                             </span>
//                         </div>

//                         {Number(order.discount) > 0 && (
//                             <div className="flex items-center justify-between text-sm">
//                                 <span className="text-muted-foreground">
//                                     Discount
//                                 </span>
//                                 <span className="text-primary">
//                                     {`- ${formatPrice(order.discount)}`}
//                                 </span>
//                             </div>
//                         )}

//                         <div className="flex items-center justify-between text-sm">
//                             <span className="text-muted-foreground">
//                                 Delivery fee
//                             </span>
//                             <span className="text-foreground">
//                                 {formatPrice(order.deliveryFee)}
//                             </span>
//                         </div>

//                         <Separator />

//                         <div className="flex items-center justify-between">
//                             <span className="font-medium text-foreground">
//                                 Total
//                             </span>
//                             <span className="text-lg font-bold text-foreground">
//                                 {formatPrice(order.totalPrice)}
//                             </span>
//                         </div>
//                     </CardContent>
//                 </Card>
//             </div>

//             <StatusTimeline order={order} />

//             <Card className="rounded-2xl border bg-background shadow-none">
//                 <CardHeader className="px-5 py-4 sm:px-6">
//                     <CardTitle className="flex items-center gap-2 text-lg">
//                         <Package className="size-4 text-muted-foreground" />
//                         {`Items (${items.length + addOns.length})`}
//                     </CardTitle>
//                 </CardHeader>

//                 <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
//                     {items.length === 0 && addOns.length === 0 && (
//                         <p className="text-sm text-muted-foreground">
//                             This order has no items.
//                         </p>
//                     )}

//                     {items.map((item) => (
//                         <div
//                             key={item._id ?? `${item.cake}-${item.name.en}`}
//                             className="flex gap-4 border-b border-border pb-4 last:border-0"
//                         >
//                             <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
//                                 <Package className="size-6 text-muted-foreground" />
//                             </div>

//                             <div className="min-w-0 flex-1">
//                                 <div className="flex flex-wrap items-start justify-between gap-2">
//                                     <div>
//                                         <p className="font-semibold text-foreground">
//                                             {item.name.en}
//                                         </p>

//                                         <p className="text-sm text-muted-foreground">
//                                             {`Quantity: ${item.quantity}`}
//                                         </p>

//                                         {item.specialInstructions && (
//                                             <p className="text-sm text-muted-foreground">
//                                                 {`Instructions: ${item.specialInstructions}`}
//                                             </p>
//                                         )}
//                                     </div>

//                                     <p className="font-semibold text-foreground">
//                                         {formatPrice(item.totalPrice)}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}

//                     {addOns.map((item) => (
//                         <div
//                             key={item._id ?? `${item.addOn}-${item.name.en}`}
//                             className="flex gap-4 border-b border-border pb-4 last:border-0"
//                         >
//                             <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
//                                 <Package className="size-6 text-muted-foreground" />
//                             </div>

//                             <div className="min-w-0 flex-1">
//                                 <div className="flex flex-wrap items-start justify-between gap-2">
//                                     <div>
//                                         <p className="font-semibold text-foreground">
//                                             {item.name.en}
//                                         </p>

//                                         <p className="text-sm text-muted-foreground">
//                                             {`Quantity: ${item.quantity}`}
//                                         </p>

//                                         {item.specialInstructions && (
//                                             <p className="text-sm text-muted-foreground">
//                                                 {`Instructions: ${item.specialInstructions}`}
//                                             </p>
//                                         )}
//                                     </div>

//                                     <p className="font-semibold text-foreground">
//                                         {formatPrice(item.totalPrice)}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </CardContent>
//             </Card>

//             <AdminNotesCard
//                 order={order}
//                 orderId={orderId}
//                 onSaved={invalidateOrderQueries}
//             />

//             <AlertDialog
//                 open={Boolean(statusConfirm)}
//                 onOpenChange={(open) => {
//                     if (!open && !isUpdatingStatus) {
//                         setStatusConfirm(null);
//                     }
//                 }}
//             >
//                 <AlertDialogContent>
//                     <AlertDialogHeader>
//                         <AlertDialogTitle>
//                             {statusConfirm === "cancelled"
//                                 ? "Cancel this order?"
//                                 : "Update order status?"}
//                         </AlertDialogTitle>

//                         <AlertDialogDescription>
//                             {statusConfirm === "cancelled" ? (
//                                 <>
//                                     You are about to cancel order{" "}
//                                     <span className="font-medium text-foreground">
//                                         #{order.orderNumber}
//                                     </span>{" "}
//                                     for{" "}
//                                     <span className="font-medium text-foreground">
//                                         {customerName}
//                                     </span>
//                                     . The reserved cake stock will be restored
//                                     and the customer will see the order as
//                                     cancelled. This cannot be undone.
//                                 </>
//                             ) : (
//                                 <>
//                                     Mark order{" "}
//                                     <span className="font-medium text-foreground">
//                                         #{order.orderNumber}
//                                     </span>{" "}
//                                     as{" "}
//                                     <span className="font-medium text-foreground">
//                                         {STATUS_LABELS[statusConfirm]}
//                                     </span>
//                                     ?{" "}
//                                     {scheduled
//                                         ? `This order is scheduled for ${formatScheduledDate(order.scheduledFor)}. `
//                                         : ""}
//                                     {statusConfirm === "delivered"
//                                         ? order.paymentMethod ===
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
//                         <AlertDialogCancel disabled={isUpdatingStatus}>
//                             Go back
//                         </AlertDialogCancel>

//                         <AlertDialogAction
//                             disabled={isUpdatingStatus}
//                             onClick={(event) => {
//                                 event.preventDefault();
//                                 updateStatus(statusConfirm);
//                             }}
//                         >
//                             {isUpdatingStatus
//                                 ? "Updating..."
//                                 : statusConfirm === "cancelled"
//                                   ? "Yes, cancel order"
//                                   : "Update status"}
//                         </AlertDialogAction>
//                     </AlertDialogFooter>
//                 </AlertDialogContent>
//             </AlertDialog>
//         </div>
//     );
// };

// export default OrderDetails;

import { useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    ArrowLeft,
    CalendarDays,
    Check,
    CheckCircle2,
    CreditCard,
    Loader2,
    MapPin,
    Package,
    Pencil,
    Printer,
    Truck,
    User,
    XCircle,
    Zap,
} from "lucide-react";
import { toast } from "sonner";

import api from "@/api/axios";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import usePatch from "@/hooks/usePatch";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedValue } from "@/utils/translation";
import { useAdminTranslation } from "@/utils/adminTranslation";
import { buildTrackingSteps, getStatusClass } from "@/utils/orderStatus";
import {
    STATUS_ACTION_LABELS,
    STATUS_LABELS,
    canCancelOrder,
    formatPaymentStatus,
    formatPrice,
    getNextStatuses,
    isAwaitingOnlinePayment,
} from "@/utils/adminOrder";

const STATUS_ICONS = {
    confirmed: Check,
    out_for_delivery: Truck,
    delivered: CheckCircle2,
};

// scheduledFor holds the Kuwait date + start time of the slot, so always
// format it in Kuwait time. Otherwise admins in other timezones could see
// the wrong day.
const formatScheduledDate = (value, language) =>
    value
        ? new Date(value).toLocaleDateString(language === "ar" ? "ar-KW" : "en-US", {
              timeZone: "Asia/Kuwait",
              weekday: "long",
              year: "numeric",
              month: "long",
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

// "Friday, November 20, 2026 · 02:00 PM - 04:00 PM"
const formatScheduleText = (order, language) => {
    const date = formatScheduledDate(order?.scheduledFor, language);
    const slot = formatTimeSlot(order?.scheduledTimeSlot, language);

    return slot ? `${date} · ${slot}` : date;
};

const isScheduledOrder = (order) =>
    order?.deliveryType === "scheduled" && Boolean(order?.scheduledFor);

const StatusBadge = ({ status }) => {
    const tx = useAdminTranslation();
    return (
        <Badge className={getStatusClass(status)}>
            {tx(STATUS_LABELS[status] ?? status)}
        </Badge>
    );
};

const StatusTimeline = ({ order }) => {
    const tx = useAdminTranslation();
    const history = order?.statusHistory ?? [];

    return (
        <Card className="rounded-2xl border bg-background shadow-none">
            <CardHeader className="px-5 py-4 sm:px-6">
                <CardTitle className="text-lg">{tx("Status history")}</CardTitle>
            </CardHeader>

            <CardContent className="px-5 pb-5 sm:pb-6">
                <div className="space-y-5">
                    {history.map((entry, index) => {
                        const enabled = index === history.length - 1;

                        return (
                            <div
                                key={index}
                                className="flex flex-col gap-3"
                                style={{ paddingTop: index === 0 ? "6px" : "0" }}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${enabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                                    >
                                        {enabled ? (
                                            <div className="relative flex size-4">
                                                <div className="absolute inline-flex size-full rounded-full bg-primary/20 animate-ping" />
                                                <div className="relative inline-flex size-4 rounded-full bg-primary" />
                                            </div>
                                        ) : (
                                            <div className="size-2 rounded-full bg-current opacity-60" />
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1">
                                        <StatusBadge status={entry?.status} />

                                        <p className="text-xs text-muted-foreground">
                                            {tx(entry?.note || "No notes")}
                                        </p>
                                    </div>
                                </div>

                                {index < history.length - 1 &&
                                    history[index + 1]?.status !==
                                        "cancelled" && (
                                        <div className="ml-11 mt-2 h-0.5 w-16 rounded bg-border sm:w-24" />
                                    )}
                            </div>
                        );
                    })}

                    {history.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            {tx("No status history yet")}
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

const OrderActionsCard = ({ order, isUpdating, onAskStatus }) => {
    const tx = useAdminTranslation();
    const nextStatuses = getNextStatuses(order);
    const changeable = nextStatuses.filter((status) => status !== "cancelled");
    const cancelAllowed = canCancelOrder(order);
    const awaitingPayment = isAwaitingOnlinePayment(order);
    const isFinal = nextStatuses.length === 0 && !awaitingPayment;

    return (
        <Card className="rounded-2xl border bg-background shadow-none">
            <CardHeader className="px-5 py-4 sm:px-6">
                <CardTitle className="text-lg">{tx("Manage order")}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-5 px-5 pb-5 sm:pb-6">
                {awaitingPayment && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
                        {tx("Awaiting online payment — status actions unlock after the customer pays. The order stays here so it can be confirmed once payment arrives.")}
                    </div>
                )}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                        <p className="text-sm font-medium text-foreground">
                            {tx("Current status")}
                        </p>

                        <div>
                            <StatusBadge status={order.orderStatus} />
                        </div>

                        <p className="text-xs text-muted-foreground">
                            {isFinal
                                ? tx("This order is finalized and can no longer change status.")
                                : tx("Update the status as you process this order. The customer sees the same status when tracking.")}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {changeable.map((status) => {
                            const Icon = STATUS_ICONS[status] ?? Check;

                            return (
                                <Button
                                    key={status}
                                    variant={
                                        status === "delivered"
                                            ? "default"
                                            : "outline"
                                    }
                                    className="rounded-xl"
                                    disabled={isUpdating}
                                    onClick={() => onAskStatus(status)}
                                >
                                    <Icon className="mr-2 size-4" />
                                    {tx(STATUS_ACTION_LABELS[status])}
                                </Button>
                            );
                        })}

                        <Button
                            variant="outline"
                            className="rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            disabled={!cancelAllowed || isUpdating}
                            onClick={() => onAskStatus("cancelled")}
                        >
                            <XCircle className="mr-2 size-4" />
                            {tx("Cancel order")}
                        </Button>
                    </div>
                </div>

                {!cancelAllowed && !isFinal && (
                    <p className="text-xs text-muted-foreground">
                        {tx("Only pending cash-on-delivery orders can be cancelled.")}
                    </p>
                )}
            </CardContent>
        </Card>
    );
};

const AdminNotesCard = ({ order, orderId, onSaved }) => {
    const tx = useAdminTranslation();
    const [open, setOpen] = useState(false);
    const [notes, setNotes] = useState(order.adminNotes ?? "");

    const { mutate: saveNotes, isPending: isSaving } = usePatch({
        url: `/admin/orders/${orderId}/notes`,
    });

    const handleOpen = () => {
        setNotes(order.adminNotes ?? "");
        setOpen(true);
    };

    const handleSave = () => {
        saveNotes(
            { adminNotes: notes },
            {
                onSuccess: (response) => {
                    toast.success(tx(response?.message || "Notes saved"));
                    setOpen(false);
                    onSaved();
                },
                onError: (error) => {
                    toast.error(
                        tx(error?.response?.data?.message || "Unable to save notes"),
                    );
                },
            },
        );
    };

    return (
        <Card className="rounded-2xl border bg-background shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 py-4 sm:px-6">
                <CardTitle className="text-lg">{tx("Admin notes")}</CardTitle>

                <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={handleOpen}
                >
                    <Pencil className="mr-1.5 size-4" />
                    {tx(order.adminNotes ? "Edit note" : "Add note")}
                </Button>
            </CardHeader>

            <CardContent className="px-5 pb-5 sm:pb-6">
                {order.adminNotes ? (
                    <p className="text-sm whitespace-pre-line text-muted-foreground">
                        {order.adminNotes}
                    </p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {tx("No notes yet. Notes are internal and only visible to admins.")}
                    </p>
                )}
            </CardContent>

            <Dialog
                open={open}
                onOpenChange={(nextOpen) => {
                    if (!nextOpen && !isSaving) {
                        setOpen(false);
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {order.adminNotes
                                ? tx("Edit admin note")
                                : tx("Add admin note")}
                        </DialogTitle>

                        <DialogDescription>
                            {tx("Internal note for this order. Only visible to admins.")}
                        </DialogDescription>
                    </DialogHeader>

                    <Textarea
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={5}
                        maxLength={1000}
                        placeholder={tx("e.g. Customer requested delivery after 6pm")}
                    />

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isSaving}
                        >
                            {tx("Cancel")}
                        </Button>

                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}
                            {tx("Save note")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    );
};

const OrderDetails = () => {
    const { orderId } = useParams();
    const queryClient = useQueryClient();
    const { language } = useLanguage();
    const tx = useAdminTranslation();
    const [statusConfirm, setStatusConfirm] = useState(null);

    const {
        data: orderResponse,
        isLoading,
        isError,
    } = useGet({
        url: `/admin/orders/${orderId}`,
        queryKey: ["admin-order", orderId],
        enabled: Boolean(orderId),
        retry: false,
    });

    const order = orderResponse?.data;

    const invalidateOrderQueries = () => {
        queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
        queryClient.invalidateQueries({ queryKey: ["admin-order", orderId] });
        queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    };

    const { mutate: updateStatus, isPending: isUpdatingStatus } = useMutation({
        mutationFn: async (newStatus) => {
            const response = await api.patch(
                `/admin/orders/${orderId}/status`,
                { status: newStatus },
            );

            return response.data;
        },
        onSuccess: (response) => {
            toast.success(tx(response?.message || "Status updated successfully"));

            setStatusConfirm(null);
            invalidateOrderQueries();
        },
        onError: (error) => {
            toast.error(
                tx(error?.response?.data?.message || "Unable to update status"),
            );

            setStatusConfirm(null);
        },
    });

    if (isLoading) {
        return (
            <div className="flex min-h-60 items-center justify-center">
                <Loader2 className="size-7 animate-spin text-primary" />
            </div>
        );
    }

    if (isError || !order) {
        return (
            <div className="space-y-6">
                <Button
                    asChild
                    variant="ghost"
                    className="-ml-3 rounded-xl text-muted-foreground"
                >
                    <Link to="/admin/orders">
                        <ArrowLeft className="mr-2 size-4" />
                        {tx("Back to orders")}
                    </Link>
                </Button>

                <div className="rounded-2xl border bg-background p-10 text-center">
                    <h2 className="text-lg font-bold text-foreground">
                        {tx("Order not found")}
                    </h2>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                        {tx("This order could not be found. It may have been removed.")}
                    </p>
                </div>
            </div>
        );
    }

    const shipping = order.shippingAddress ?? {};
    const items = order.items ?? [];
    const addOns = order.addOns ?? [];
    const trackingSteps = buildTrackingSteps(order, language);
    const customerName = shipping.fullName || order.user?.username;
    const scheduled = isScheduledOrder(order);
    const isFinalized =
        order.orderStatus === "delivered" || order.orderStatus === "cancelled";
    const printAddress = [
        shipping.block && `${tx("Block")}: ${shipping.block}`,
        shipping.street && `${tx("Street")}: ${shipping.street}`,
        shipping.building && `${tx("Building")}: ${shipping.building}`,
        shipping.floor && `${tx("Floor")}: ${shipping.floor}`,
        shipping.apartmentNo && `${tx("Apt")}: ${shipping.apartmentNo}`,
        shipping.area,
        shipping.governorate,
        shipping.zipCode && `${tx("Zip")}: ${shipping.zipCode}`,
    ]
        .filter(Boolean)
        .join(language === "ar" ? "، " : ", ");

    return (
        <>
            <style>{`
                @media print {
                    @page { margin: 0; }
                    body * { visibility: hidden !important; }
                    .order-print-sheet,
                    .order-print-sheet * { visibility: visible !important; }
                    .order-print-sheet {
                        position: absolute !important;
                        inset: 0 !important;
                        display: block !important;
                        width: 100% !important;
                        padding: 12mm !important;
                        background: #fff !important;
                        color: #111 !important;
                    }
                    .order-print-sheet * { color: #111 !important; }
                }
            `}</style>

            <section
                className="order-print-sheet hidden bg-white text-black print:block"
                dir={language === "ar" ? "rtl" : "ltr"}
            >
                <header className="border-b-2 border-black pb-4">
                    <h1 className="text-2xl font-bold">
                        {tx("Delivery slip")}
                    </h1>
                    <p className="mt-2 text-lg font-semibold">
                        {tx("Order number")}: #{order.orderNumber}
                    </p>
                    <p className="mt-1 text-sm">
                        {tx("Order date")}:{" "}
                        {new Date(order.createdAt).toLocaleDateString(
                            language === "ar" ? "ar-KW" : "en-US",
                            { year: "numeric", month: "long", day: "numeric" },
                        )}
                    </p>
                </header>

                <div className="mt-5 grid grid-cols-2 gap-6">
                    <section className="break-inside-avoid">
                        <h2 className="border-b border-gray-400 pb-1 text-base font-bold">
                            {tx("Customer details")}
                        </h2>
                        <p className="mt-2 font-semibold">{customerName}</p>
                        {(order.customerEmail || order.user?.email) && (
                            <p className="mt-1 text-sm">
                                {order.customerEmail || order.user?.email}
                            </p>
                        )}
                        {shipping.phone && (
                            <p className="mt-1 text-sm">{shipping.phone}</p>
                        )}
                    </section>

                    <section className="break-inside-avoid">
                        <h2 className="border-b border-gray-400 pb-1 text-base font-bold">
                            {tx("Delivery address")}
                        </h2>
                        <p className="mt-2 text-sm">{printAddress}</p>
                        {shipping.notes && (
                            <p className="mt-2 text-sm">
                                {tx("Note")}: {shipping.notes}
                            </p>
                        )}
                        <p className="mt-2 text-sm font-semibold">
                            {tx("Delivery time")}:{" "}
                            {scheduled
                                ? formatScheduleText(order, language)
                                : tx("As soon as possible")}
                        </p>
                    </section>
                </div>

                <section className="mt-6 break-inside-avoid">
                    <h2 className="border-b border-black pb-1 text-base font-bold">
                        {tx("Order items")}
                    </h2>
                    <table className="mt-2 w-full border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-gray-400 text-start">
                                <th className="py-2 text-start font-semibold">
                                    {tx("Items")}
                                </th>
                                <th className="py-2 text-center font-semibold">
                                    {tx("Quantity")}
                                </th>
                                <th className="py-2 text-end font-semibold">
                                    {tx("Price")}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => (
                                <tr
                                    key={item._id ?? `cake-${index}`}
                                    className="border-b border-gray-300"
                                >
                                    <td className="py-2">
                                        {getLocalizedValue(item.name, language)}
                                        {item.specialInstructions && (
                                            <span className="block text-xs">
                                                {tx("Instructions")}:{" "}
                                                {item.specialInstructions}
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-2 text-center">
                                        {item.quantity}
                                    </td>
                                    <td className="py-2 text-end">
                                        {formatPrice(item.totalPrice)}
                                    </td>
                                </tr>
                            ))}
                            {addOns.map((item, index) => (
                                <tr
                                    key={item._id ?? `add-on-${index}`}
                                    className="border-b border-gray-300"
                                >
                                    <td className="py-2">
                                        {getLocalizedValue(item.name, language)}
                                        {item.specialInstructions && (
                                            <span className="block text-xs">
                                                {tx("Instructions")}:{" "}
                                                {item.specialInstructions}
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-2 text-center">
                                        {item.quantity}
                                    </td>
                                    <td className="py-2 text-end">
                                        {formatPrice(item.totalPrice)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="mt-6 flex justify-between gap-6 break-inside-avoid">
                    <div>
                        <p>
                            {tx("Payment method")}:{" "}
                            {order.paymentMethod === "online"
                                ? tx("Online payment")
                                : tx("Cash on delivery")}
                        </p>
                        <p className="mt-1">
                            {tx("Payment status")}:{" "}
                            {tx(formatPaymentStatus(order.paymentStatus))}
                        </p>
                        {order.paymentMethod === "cash_on_delivery" &&
                            order.paymentStatus !== "paid" && (
                                <p className="mt-2 font-bold">
                                    {tx("Amount to collect")}:{" "}
                                    {formatPrice(order.totalPrice)}
                                </p>
                            )}
                    </div>
                    <p className="text-lg font-bold">
                        {tx("Total")}: {formatPrice(order.totalPrice)}
                    </p>
                </section>
            </section>

            <div className="space-y-6 print:hidden">
            <div>
                <Button
                    asChild
                    variant="ghost"
                    className="-ml-3 mb-4 rounded-xl text-muted-foreground"
                >
                    <Link to="/admin/orders">
                        <ArrowLeft className="mr-2 size-4" />
                        {tx("Back to orders")}
                    </Link>
                </Button>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="mb-1 text-sm font-semibold text-primary">
                            {tx("Orders")}
                        </p>

                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            {`Order #${order.orderNumber}`}
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {`${tx("Placed on")} ${new Date(order.createdAt).toLocaleDateString(language === "ar" ? "ar-KW" : "en-US", { year: "numeric", month: "long", day: "numeric" })}`}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <StatusBadge status={order.orderStatus} />
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-4" />
                            {tx("Print delivery slip")}
                        </Button>
                    </div>
                </div>
            </div>

            {scheduled && !isFinalized && (
                <div className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-5 py-4">
                    <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" />

                    <div>
                        <p className="text-sm font-semibold text-foreground">
                            {tx("Scheduled delivery")}
                        </p>

                        <p className="mt-0.5 text-sm font-medium text-foreground">
                            {formatScheduleText(order, language)}
                        </p>

                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {tx("The customer asked for this order to be delivered in this time window. Please prepare it accordingly.")}
                        </p>
                    </div>
                </div>
            )}

            <OrderActionsCard
                order={order}
                isUpdating={isUpdatingStatus}
                onAskStatus={setStatusConfirm}
            />

            <Card className="rounded-2xl border bg-background shadow-none">
                <CardHeader className="px-5 py-4 sm:px-6">
                    <CardTitle className="text-lg">
                        {tx("Fulfillment progress")}
                    </CardTitle>
                </CardHeader>

                <CardContent className="px-5 pb-5 sm:pb-6">
                    <div
                        className={`grid gap-3 ${trackingSteps.length > 1 ? "sm:grid-cols-4" : ""}`}
                    >
                        {trackingSteps.map((step) => {
                            const Icon = step.icon;
                            const isCancelled = step.key === "cancelled";
                            const isDone =
                                Boolean(step.completed) ||
                                Boolean(step.current);

                            return (
                                <div
                                    key={step.key}
                                    className={`rounded-xl border p-4 ${
                                        step.current
                                            ? "border-primary bg-primary/5"
                                            : isDone
                                              ? "border-primary/40 bg-primary/[0.03]"
                                              : "border-border"
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <Icon
                                            className={`size-4 ${
                                                isCancelled
                                                    ? "text-destructive"
                                                    : isDone
                                                      ? "text-primary"
                                                      : "text-muted-foreground"
                                            }`}
                                        />

                                        {isCancelled ? (
                                            <XCircle className="size-3.5 text-destructive" />
                                        ) : (
                                            isDone && (
                                                <Check className="size-3.5 text-primary" />
                                            )
                                        )}
                                    </div>

                                    <p className="mt-2 text-sm font-medium text-foreground">
                                        {tx(step.title)}
                                    </p>

                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {step.date ||
                                            (step.current
                                                ? tx("In progress")
                                                : isDone
                                                  ? tx("Completed")
                                                  : tx("Not started"))}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="rounded-2xl border bg-background shadow-none">
                    <CardHeader className="px-5 py-4 sm:px-6">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <User className="size-4 text-muted-foreground" />
                            {tx("Customer & delivery")}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {tx("Customer")}
                            </p>

                            <p className="font-medium text-foreground">
                                {customerName}
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {order.user?.email}
                            </p>

                            {shipping.phone && (
                                <p className="text-sm text-muted-foreground">
                                    {shipping.phone}
                                </p>
                            )}
                        </div>

                        <div>
                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {scheduled ? (
                                    <CalendarDays className="size-3.5" />
                                ) : (
                                    <Zap className="size-3.5" />
                                )}
                                {tx("Delivery time")}
                            </p>

                            {scheduled ? (
                                <>
                                    <p className="mt-1 text-sm font-medium text-foreground">
                                        {formatScheduledDate(order.scheduledFor, language)}
                                    </p>

                                    {order.scheduledTimeSlot && (
                                        <p className="text-sm font-medium text-foreground">
                                            {formatTimeSlot(order.scheduledTimeSlot, language)}
                                        </p>
                                    )}

                                    <p className="text-xs text-muted-foreground">
                                        {tx("Scheduled for later (Kuwait time)")}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="mt-1 text-sm font-medium text-foreground">
                                        {tx("As soon as possible")}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {tx("Ordered for now")}
                                    </p>
                                </>
                            )}
                        </div>

                        <div>
                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <MapPin className="size-3.5" />
                                {tx("Delivery address")}
                            </p>

                            <p className="mt-1 text-sm text-foreground">
                                {[
                                    `${tx("Block")} ${shipping.block}`,
                                    `${tx("Street")} ${shipping.street}`,
                                    `${tx("Building")} ${shipping.building}`,
                                    shipping.floor
                                        ? `${tx("Floor")} ${shipping.floor}`
                                        : null,
                                    shipping.apartmentNo
                                        ? `${tx("Apt")} ${shipping.apartmentNo}`
                                        : null,
                                    shipping.area,
                                    shipping.governorate,
                                    shipping.zipCode
                                        ? `${tx("Zip")} ${shipping.zipCode}`
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(", ")}
                            </p>

                            {shipping.notes && (
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {`${tx("Note")}: ${shipping.notes}`}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border bg-background shadow-none">
                    <CardHeader className="px-5 py-4 sm:px-6">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <CreditCard className="size-4 text-muted-foreground" />
                            {tx("Payment summary")}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-3 px-5 pb-5 sm:pb-6">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                {tx("Method")}
                            </span>
                            <span className="font-medium text-foreground">
                                {order.paymentMethod === "online"
                                    ? tx("Online payment")
                                    : tx("Cash on delivery")}
                            </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                {tx("Payment status")}
                            </span>
                            <Badge
                                className={
                                    order.paymentStatus === "paid"
                                        ? "bg-primary/10 text-primary"
                                        : order.paymentStatus === "failed"
                                          ? "bg-destructive/10 text-destructive"
                                          : "bg-amber-500/10 text-amber-600"
                                }
                            >
                                {tx(formatPaymentStatus(order.paymentStatus))}
                            </Badge>
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                {tx("Subtotal")}
                            </span>
                            <span className="text-foreground">
                                {formatPrice(order.subtotal)}
                            </span>
                        </div>

                        {Number(order.discount) > 0 && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    {tx("Discount")}
                                </span>
                                <span className="text-primary">
                                    {`- ${formatPrice(order.discount)}`}
                                </span>
                            </div>
                        )}

                        {Number(order.couponDiscount) > 0 && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    {tx("Coupon discount")}
                                    {order.couponCode
                                        ? ` (${order.couponCode})`
                                        : ""}
                                </span>
                                <span className="text-primary">
                                    - {formatPrice(order.couponDiscount)}
                                </span>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                {tx("Delivery fee")}
                            </span>
                            <span className="text-foreground">
                                {formatPrice(order.deliveryFee)}
                            </span>
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between">
                            <span className="font-medium text-foreground">
                                {tx("Total")}
                            </span>
                            <span className="text-lg font-bold text-foreground">
                                {formatPrice(order.totalPrice)}
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <StatusTimeline order={order} />

            <Card className="rounded-2xl border bg-background shadow-none">
                <CardHeader className="px-5 py-4 sm:px-6">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Package className="size-4 text-muted-foreground" />
                        {`${tx("Items")} (${items.length + addOns.length})`}
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 px-5 pb-5 sm:pb-6">
                    {items.length === 0 && addOns.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            {tx("This order has no items.")}
                        </p>
                    )}

                    {items.map((item) => (
                        <div
                            key={item._id ?? `${item.cake}-${item.name.en}`}
                            className="flex gap-4 border-b border-border pb-4 last:border-0"
                        >
                            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                                {item.imageUrl ? (
                                    <img
                                        src={item.imageUrl}
                                        alt={getLocalizedValue(item.name, language)}
                                        className="size-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <Package className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {getLocalizedValue(item.name, language)}
                                        </p>

                                        <p className="text-sm text-muted-foreground">
                                            {`${tx("Quantity")}: ${item.quantity}`}
                                        </p>

                                        {item.specialInstructions && (
                                            <p className="text-sm text-muted-foreground">
                                                {`${tx("Instructions")}: ${item.specialInstructions}`}
                                            </p>
                                        )}
                                    </div>

                                    <p className="font-semibold text-foreground">
                                        {formatPrice(item.totalPrice)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {addOns.map((item) => (
                        <div
                            key={item._id ?? `${item.addOn}-${item.name.en}`}
                            className="flex gap-4 border-b border-border pb-4 last:border-0"
                        >
                            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                                {item.imageUrl ? (
                                    <img
                                        src={item.imageUrl}
                                        alt={getLocalizedValue(item.name, language)}
                                        className="size-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <Package className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {getLocalizedValue(item.name, language)}
                                        </p>

                                        <p className="text-sm text-muted-foreground">
                                            {`${tx("Quantity")}: ${item.quantity}`}
                                        </p>

                                        {item.specialInstructions && (
                                            <p className="text-sm text-muted-foreground">
                                                {`${tx("Instructions")}: ${item.specialInstructions}`}
                                            </p>
                                        )}
                                    </div>

                                    <p className="font-semibold text-foreground">
                                        {formatPrice(item.totalPrice)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <AdminNotesCard
                order={order}
                orderId={orderId}
                onSaved={invalidateOrderQueries}
            />

            <AlertDialog
                open={Boolean(statusConfirm)}
                onOpenChange={(open) => {
                    if (!open && !isUpdatingStatus) {
                        setStatusConfirm(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {statusConfirm === "cancelled"
                                ? tx("Cancel this order?")
                                : tx("Update order status?")}
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            {statusConfirm === "cancelled" ? (
                                <>
                                    {tx("You are about to cancel order")}{" "}
                                    <span className="font-medium text-foreground">
                                        #{order.orderNumber}
                                    </span>{" "}
                                    {tx("for")}{" "}
                                    <span className="font-medium text-foreground">
                                        {customerName}
                                    </span>
                                    . {tx("The reserved cake stock will be restored and the customer will see the order as cancelled. This cannot be undone.")}
                                </>
                            ) : (
                                <>
                                    {tx("Mark order")}{" "}
                                    <span className="font-medium text-foreground">
                                        #{order.orderNumber}
                                    </span>{" "}
                                    {tx("as")}{" "}
                                    <span className="font-medium text-foreground">
                                        {tx(STATUS_LABELS[statusConfirm])}
                                    </span>
                                    ?{" "}
                                    {scheduled
                                        ? `${tx("This order is scheduled for")} ${formatScheduleText(order, language)}. `
                                        : ""}
                                    {statusConfirm === "delivered"
                                        ? order.paymentMethod ===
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
                        <AlertDialogCancel disabled={isUpdatingStatus}>
                            {tx("Go back")}
                        </AlertDialogCancel>

                        <AlertDialogAction
                            disabled={isUpdatingStatus}
                            onClick={(event) => {
                                event.preventDefault();
                                updateStatus(statusConfirm);
                            }}
                        >
                            {isUpdatingStatus
                                ? tx("Updating...")
                                : statusConfirm === "cancelled"
                                  ? tx("Yes, cancel order")
                                  : tx("Update status")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            </div>
        </>
    );
};

export default OrderDetails;