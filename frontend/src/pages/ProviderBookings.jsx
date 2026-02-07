import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { Eye, FileText } from 'lucide-react';
import jsPDF from 'jspdf';

const ProviderBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPriceModal, setShowPriceModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [bookingPayment, setBookingPayment] = useState(null);
    const [price, setPrice] = useState('');
    const [reportStartDate, setReportStartDate] = useState('');
    const [reportEndDate, setReportEndDate] = useState('');
    const [generatingReport, setGeneratingReport] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Get current provider using /me endpoint
            const providerRes = await axios.get('http://localhost:8080/providers/me');
            const provider = providerRes.data;

            // Get all bookings and filter by current provider
            const bookingsRes = await axios.get('http://localhost:8080/bookings');
            const myBookings = bookingsRes.data.filter(b => b.serviceProvider?.id === provider.id);
            setBookings(myBookings);

            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setLoading(false);
        }
    };

    const handleAssignPrice = (booking) => {
        setSelectedBooking(booking);
        setPrice(booking.price || '');
        setShowPriceModal(true);
    };

    const handleViewDetails = async (booking) => {
        setSelectedBooking(booking);

        // Fetch payment information for this booking
        try {
            const paymentsRes = await axios.get('http://localhost:8080/payments');
            const payment = paymentsRes.data.find(p => p.booking?.id === booking.id);
            setBookingPayment(payment || null);
        } catch (err) {
            console.error('Error fetching payment:', err);
            setBookingPayment(null);
        }

        setShowDetailsModal(true);
    };

    const handlePriceSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:8080/bookings/${selectedBooking.id}`, {
                ...selectedBooking,
                price: parseFloat(price),
                status: 'IN_PROGRESS'
            });
            alert('Price assigned successfully!');
            setShowPriceModal(false);
            setPrice('');
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Failed to assign price');
        }
    };

    const handleGenerateReport = async (e) => {
        e.preventDefault();

        if (!reportStartDate || !reportEndDate) {
            alert('Please select both start and end dates');
            return;
        }

        setGeneratingReport(true);
        try {
            // Convert dates to ISO format
            const startDateTime = new Date(reportStartDate).toISOString();
            const endDateTime = new Date(reportEndDate + 'T23:59:59').toISOString();

            const response = await axios.get('http://localhost:8080/providers/report', {
                params: {
                    startDate: startDateTime,
                    endDate: endDateTime
                }
            });

            const report = response.data;

            // Create PDF
            const doc = new jsPDF();
            let yPos = 20;
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20;
            const contentWidth = pageWidth - (margin * 2);

            // Title
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.text('BOOKING REPORT', pageWidth / 2, yPos, { align: 'center' });
            yPos += 10;

            // Period and Generated Date
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text(`Period: ${new Date(reportStartDate).toLocaleDateString()} - ${new Date(reportEndDate).toLocaleDateString()}`, pageWidth / 2, yPos, { align: 'center' });
            yPos += 6;
            doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, yPos, { align: 'center' });
            yPos += 15;

            // Summary Section
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('SUMMARY', margin, yPos);
            yPos += 8;

            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');

            // Summary stats in two columns
            const col1X = margin;
            const col2X = pageWidth / 2;

            doc.text(`Total Bookings: ${report.totalBookings}`, col1X, yPos);
            doc.text(`Total Revenue: $${parseFloat(report.totalRevenue).toFixed(2)}`, col2X, yPos);
            yPos += 6;

            doc.text(`Pending: ${report.pendingBookings}`, col1X, yPos);
            doc.text(`Confirmed Revenue: $${parseFloat(report.confirmedRevenue).toFixed(2)}`, col2X, yPos);
            yPos += 6;

            doc.text(`Confirmed: ${report.confirmedBookings}`, col1X, yPos);
            doc.text(`Completed Revenue: $${parseFloat(report.completedRevenue).toFixed(2)}`, col2X, yPos);
            yPos += 6;

            doc.text(`Completed: ${report.completedBookings}`, col1X, yPos);
            yPos += 6;

            doc.text(`Cancelled: ${report.cancelledBookings}`, col1X, yPos);
            yPos += 15;

            // Service Breakdown
            if (report.serviceSummaries && report.serviceSummaries.length > 0) {
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.text('SERVICE BREAKDOWN', margin, yPos);
                yPos += 8;

                doc.setFontSize(10);
                doc.setFont(undefined, 'normal');

                report.serviceSummaries.forEach((service, index) => {
                    if (yPos > 270) {
                        doc.addPage();
                        yPos = 20;
                    }
                    doc.text(`${index + 1}. ${service.serviceName}: ${service.count} bookings, $${parseFloat(service.revenue).toFixed(2)}`, margin, yPos);
                    yPos += 6;
                });
                yPos += 10;
            }

            // Detailed Bookings
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            if (yPos > 260) {
                doc.addPage();
                yPos = 20;
            }
            doc.text('DETAILED BOOKINGS', margin, yPos);
            yPos += 8;

            doc.setFontSize(9);
            doc.setFont(undefined, 'normal');

            report.bookings.forEach((booking, index) => {
                // Check if we need a new page
                if (yPos > 260) {
                    doc.addPage();
                    yPos = 20;
                }

                // Booking header
                doc.setFont(undefined, 'bold');
                doc.text(`${index + 1}. Booking #${booking.id}`, margin, yPos);
                yPos += 5;

                doc.setFont(undefined, 'normal');
                doc.text(`Customer: ${booking.customer?.name || 'N/A'}`, margin + 5, yPos);
                yPos += 5;
                doc.text(`Service: ${booking.service?.serviceName || 'N/A'}`, margin + 5, yPos);
                yPos += 5;
                doc.text(`Date: ${new Date(booking.bookingDate).toLocaleString()}`, margin + 5, yPos);
                yPos += 5;
                doc.text(`Price: ${booking.price ? '$' + booking.price : 'Not Set'}`, margin + 5, yPos);
                yPos += 5;
                doc.text(`Status: ${booking.status}`, margin + 5, yPos);
                yPos += 8;
            });

            // Save PDF
            doc.save(`booking-report-${reportStartDate}-to-${reportEndDate}.pdf`);

            alert('Report generated successfully!');
            setShowReportModal(false);
            setReportStartDate('');
            setReportEndDate('');
        } catch (err) {
            console.error('Error generating report:', err);
            alert('Failed to generate report. Please try again.');
        } finally {
            setGeneratingReport(false);
        }
    };

    const pendingBookings = bookings.filter(b => b.status === 'PENDING');
    const otherBookings = bookings.filter(b => b.status !== 'PENDING');

    return (
        <DashboardLayout title="My Bookings" showSidebar={true}>
            {/* Generate Report Button */}
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    className="btn-primary"
                    onClick={() => setShowReportModal(true)}
                    style={{
                        padding: '0.75rem 1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none'
                    }}
                >
                    <FileText size={20} />
                    Generate Report
                </button>
            </div>

            {/* Pending Bookings - Need Price Assignment */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Pending Bookings - Assign Price</h3>
                {loading ? (
                    <p>Loading...</p>
                ) : pendingBookings.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No pending bookings</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Customer</th>
                                <th>Service</th>
                                <th>Date</th>
                                <th>Description</th>
                                <th>Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingBookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.customer?.name}</td>
                                    <td>{booking.service?.serviceName}</td>
                                    <td>{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {booking.description}
                                    </td>
                                    <td>
                                        {booking.price ? (
                                            <span className="badge badge-success">${booking.price}</span>
                                        ) : (
                                            <span className="badge badge-warning">Not Set</span>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleAssignPrice(booking)}
                                                style={{ padding: '0.5rem 1rem' }}
                                            >
                                                {booking.price ? 'Update Price' : 'Assign Price'}
                                            </button>
                                            <button
                                                className="btn-secondary"
                                                onClick={() => handleViewDetails(booking)}
                                                style={{
                                                    padding: '0.5rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                                title="View Details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* All Bookings */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>All Bookings</h3>
                {loading ? (
                    <p>Loading...</p>
                ) : otherBookings.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No other bookings</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Customer</th>
                                <th>Service</th>
                                <th>Date</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {otherBookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.customer?.name}</td>
                                    <td>{booking.service?.serviceName}</td>
                                    <td>{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td>${booking.price || 'N/A'}</td>
                                    <td>
                                        <span className={`badge ${booking.status === 'COMPLETED' ? 'badge-success' :
                                            booking.status === 'CANCELLED' ? 'badge-danger' : 'badge-info'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn-secondary"
                                            onClick={() => handleViewDetails(booking)}
                                            style={{
                                                padding: '0.5rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                            title="View Details"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Price Assignment Modal */}
            {showPriceModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{
                        padding: '2rem',
                        width: '90%',
                        maxWidth: '500px',
                        backgroundColor: 'var(--bg-card)',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Assign Price</h3>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            Booking #{selectedBooking?.id} - {selectedBooking?.service?.serviceName}
                        </p>
                        <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                            <strong>Description:</strong> {selectedBooking?.description}
                        </p>

                        <form onSubmit={handlePriceSubmit}>
                            <div className="form-group">
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                                    Price ($)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="input-field"
                                    style={{ width: '100%', padding: '0.75rem' }}
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    placeholder="Enter price"
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn-primary full-width" style={{ padding: '0.75rem' }}>
                                    Confirm Price
                                </button>
                                <button
                                    type="button"
                                    className="btn-secondary full-width"
                                    style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}
                                    onClick={() => setShowPriceModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Booking Details Modal */}
            {showDetailsModal && selectedBooking && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    overflowY: 'auto',
                    padding: '2rem 0'
                }}>
                    <div className="glass-panel" style={{
                        padding: '2rem',
                        width: '90%',
                        maxWidth: '700px',
                        backgroundColor: 'var(--bg-card)',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        border: '1px solid var(--border-color)',
                        margin: 'auto'
                    }}>
                        <h3 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--accent-color)', paddingBottom: '0.5rem' }}>
                            Booking Details
                        </h3>

                        {/* Booking Information */}
                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-color)' }}>
                                📋 Booking Information
                            </h4>
                            <div style={{
                                background: 'var(--bg-secondary)',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '0.75rem'
                            }}>
                                <div>
                                    <strong>Booking ID:</strong> #{selectedBooking.id}
                                </div>
                                <div>
                                    <strong>Status:</strong>{' '}
                                    <span className={`badge ${selectedBooking.status === 'COMPLETED' ? 'badge-success' :
                                        selectedBooking.status === 'CONFIRMED' ? 'badge-info' :
                                            selectedBooking.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'
                                        }`}>
                                        {selectedBooking.status}
                                    </span>
                                </div>
                                <div>
                                    <strong>Service:</strong> {selectedBooking.service?.serviceName}
                                </div>
                                <div>
                                    <strong>Date:</strong> {new Date(selectedBooking.bookingDate).toLocaleString()}
                                </div>
                                <div style={{ gridColumn: '1 / -1' }}>
                                    <strong>Description:</strong> {selectedBooking.description}
                                </div>
                                <div>
                                    <strong>Price:</strong>{' '}
                                    {selectedBooking.price ? (
                                        <span style={{ color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                                            ${selectedBooking.price}
                                        </span>
                                    ) : (
                                        <span className="badge badge-warning">Not Set</span>
                                    )}
                                </div>
                                <div>
                                    <strong>Created:</strong> {new Date(selectedBooking.createdAt).toLocaleString()}
                                </div>
                            </div>
                        </div>

                        {/* Customer Information */}
                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-color)' }}>
                                👤 Customer Information
                            </h4>
                            <div style={{
                                background: 'var(--bg-secondary)',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '0.75rem'
                            }}>
                                <div>
                                    <strong>Name:</strong> {selectedBooking.customer?.name}
                                </div>
                                <div>
                                    <strong>Email:</strong> {selectedBooking.customer?.email}
                                </div>
                                <div>
                                    <strong>Contact:</strong> {selectedBooking.customer?.contactNumber || 'N/A'}
                                </div>
                                <div>
                                    <strong>Address:</strong> {selectedBooking.customer?.address || 'N/A'}
                                </div>
                            </div>
                        </div>

                        {/* Payment Information */}
                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-color)' }}>
                                💳 Payment Information
                            </h4>
                            {bookingPayment ? (
                                <div style={{
                                    background: 'var(--bg-secondary)',
                                    padding: '1rem',
                                    borderRadius: '0.5rem',
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '0.75rem'
                                }}>
                                    <div>
                                        <strong>Payment ID:</strong> #{bookingPayment.id}
                                    </div>
                                    <div>
                                        <strong>Amount:</strong>{' '}
                                        <span style={{ color: 'var(--accent-color)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                                            ${bookingPayment.amount}
                                        </span>
                                    </div>
                                    <div>
                                        <strong>Method:</strong> {bookingPayment.paymentMethod}
                                    </div>
                                    <div>
                                        <strong>Status:</strong>{' '}
                                        <span className={`badge ${bookingPayment.status === 'COMPLETED' ? 'badge-success' : 'badge-warning'}`}>
                                            {bookingPayment.status}
                                        </span>
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <strong>Payment Date:</strong> {new Date(bookingPayment.paymentDate).toLocaleString()}
                                    </div>
                                </div>
                            ) : (
                                <div style={{
                                    background: 'var(--bg-secondary)',
                                    padding: '1.5rem',
                                    borderRadius: '0.5rem',
                                    textAlign: 'center',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <p>No payment information available</p>
                                    {selectedBooking.status === 'PENDING' && !selectedBooking.price && (
                                        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                            Assign a price to enable payment
                                        </p>
                                    )}
                                    {selectedBooking.status === 'PENDING' && selectedBooking.price && (
                                        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                            Waiting for customer payment
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                className="btn-primary"
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    setBookingPayment(null);
                                }}
                                style={{ padding: '0.75rem 2rem' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Report Generation Modal */}
            {showReportModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{
                        padding: '2rem',
                        width: '90%',
                        maxWidth: '500px',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Generate Booking Report</h2>
                        <form onSubmit={handleGenerateReport}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={reportStartDate}
                                    onChange={(e) => setReportStartDate(e.target.value)}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--border-color)',
                                        background: 'var(--bg-secondary)',
                                        color: 'var(--text-primary)',
                                        fontSize: '1rem'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={reportEndDate}
                                    onChange={(e) => setReportEndDate(e.target.value)}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--border-color)',
                                        background: 'var(--bg-secondary)',
                                        color: 'var(--text-primary)',
                                        fontSize: '1rem'
                                    }}
                                />
                            </div>

                            <div style={{
                                background: 'var(--bg-secondary)',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                marginBottom: '1.5rem',
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)'
                            }}>
                                <p style={{ marginBottom: '0.5rem' }}>📊 Report will include:</p>
                                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                                    <li>Booking statistics by status</li>
                                    <li>Revenue breakdown</li>
                                    <li>Service-wise performance</li>
                                    <li>Detailed booking list</li>
                                </ul>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => {
                                        setShowReportModal(false);
                                        setReportStartDate('');
                                        setReportEndDate('');
                                    }}
                                    style={{ padding: '0.75rem 1.5rem' }}
                                    disabled={generatingReport}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    style={{
                                        padding: '0.75rem 1.5rem',
                                        background: generatingReport ? '#666' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        border: 'none'
                                    }}
                                    disabled={generatingReport}
                                >
                                    {generatingReport ? 'Generating...' : 'Generate & Download'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ProviderBookings;
