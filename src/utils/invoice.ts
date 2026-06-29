import { Order } from '../types';

export const printInvoice = (order: Order) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download or print your invoice.');
    return;
  }

  const orderDate = new Date(order.date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const totalAmountInBDT = Math.round(order.totalAmount * 120);

  const itemsHtml = order.items.map((item, idx) => {
    const discountedPrice = item.product.price * (1 - item.product.discountPercentage / 100);
    const itemTotalBDT = Math.round(discountedPrice * 120 * item.quantity);
    return `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 12px 8px; font-weight: 700; text-align: left;">${idx + 1}</td>
        <td style="padding: 12px 8px; text-align: left;">
          <div style="font-weight: 800; color: #1e293b;">${item.product.name}</div>
          <div style="font-size: 10px; color: #64748b;">Category: ${item.product.category} | Brand: ${item.product.brand}</div>
        </td>
        <td style="padding: 12px 8px; font-weight: 600; text-align: right; font-family: monospace;">$${discountedPrice.toFixed(2)}</td>
        <td style="padding: 12px 8px; font-weight: 700; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px 8px; font-weight: 800; text-align: right; color: #4f46e5; font-family: monospace;">৳${itemTotalBDT.toLocaleString()} BDT</td>
      </tr>
    `;
  }).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${order.id}</title>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #334155;
          margin: 0;
          padding: 40px;
          background: #ffffff;
        }
        .invoice-container {
          max-width: 800px;
          margin: 0 auto;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2px solid #f1f5f9;
          padding-bottom: 30px;
          margin-bottom: 30px;
        }
        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo-icon {
          background: #4f46e5;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-size: 20px;
        }
        .brand-name {
          font-size: 22px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #1e293b;
        }
        .meta-invoice {
          text-align: right;
        }
        .meta-invoice h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 900;
          color: #4f46e5;
          letter-spacing: -1px;
        }
        .meta-invoice p {
          margin: 4px 0 0;
          font-size: 11px;
          font-weight: 800;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .details-grid {
          display: grid;
          grid-template-cols: 1fr 1fr;
          gap: 40px;
          margin-bottom: 40px;
        }
        .details-block h4 {
          margin: 0 0 10px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          color: #94a3b8;
          letter-spacing: 1px;
        }
        .details-block p {
          margin: 4px 0;
          font-size: 13px;
          line-height: 1.6;
          font-weight: 600;
          color: #334155;
        }
        .details-block span {
          font-weight: 800;
          color: #0f172a;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background: #f8fafc;
          padding: 12px 8px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          color: #475569;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #cbd5e1;
        }
        .totals-section {
          display: flex;
          justify-content: flex-end;
          border-top: 2px solid #f1f5f9;
          padding-top: 20px;
        }
        .totals-table {
          width: 300px;
          margin-bottom: 0;
        }
        .totals-table tr td {
          padding: 8px 0;
          font-size: 13px;
          font-weight: 600;
        }
        .grand-total {
          font-size: 20px !important;
          font-weight: 900 !important;
          color: #4f46e5;
          border-top: 2px solid #4f46e5;
          padding-top: 12px !important;
        }
        .footer-badge {
          text-align: center;
          margin-top: 50px;
          border-top: 1px dashed #cbd5e1;
          padding-top: 20px;
          font-size: 10px;
          color: #94a3b8;
          font-weight: 700;
          letter-spacing: 0.5px;
        }
        .verified-seal {
          display: inline-block;
          border: 2px solid #10b981;
          color: #10b981;
          font-size: 10px;
          font-weight: 900;
          padding: 6px 12px;
          border-radius: 8px;
          text-transform: uppercase;
          letter-spacing: 1px;
          transform: rotate(-3deg);
          margin-top: 15px;
        }
        @media print {
          body {
            padding: 0;
          }
          .invoice-container {
            border: none;
            box-shadow: none;
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <!-- HEADER -->
        <div class="header">
          <div class="logo-section">
            <div class="logo-icon">T</div>
            <div>
              <span class="brand-name">TrendSphere Hub</span>
              <p style="margin: 2px 0 0; font-size: 11px; color: #64748b; font-weight: 700;">Your Premium Lifestyle Store</p>
            </div>
          </div>
          <div class="meta-invoice">
            <h1>INVOICE</h1>
            <p>Order ID: ${order.id}</p>
          </div>
        </div>

        <!-- DETAILS GRID -->
        <div class="details-grid">
          <div class="details-block">
            <h4>Billed To</h4>
            <p><span>Payment Channel:</span> ${order.paymentMethod.toUpperCase()}</p>
            <p><span>Sender / Account No:</span> ${order.paymentMethod === 'bank' ? order.paymentDetails.accountNumber || order.paymentDetails.depositorName : order.paymentDetails.senderNumber}</p>
            ${order.paymentDetails.bankName ? `<p><span>Bank Name:</span> ${order.paymentDetails.bankName}</p>` : ''}
            ${order.paymentDetails.trxId ? `<p><span>TxID:</span> <span style="font-family: monospace; color: #4f46e5;">${order.paymentDetails.trxId}</span></p>` : ''}
          </div>
          <div class="details-block" style="text-align: right;">
            <h4>Invoice details</h4>
            <p><span>Date Placed:</span> ${orderDate}</p>
            <p><span>Status:</span> <span style="color: ${order.status === 'accepted' ? '#10b981' : '#f59e0b'}">${order.status.toUpperCase()}</span></p>
            <p><span>Authorized By:</span> Admin Rimon Majumder</p>
          </div>
        </div>

        <!-- ITEMS TABLE -->
        <table>
          <thead>
            <tr>
              <th style="width: 50px; text-align: left;">SL</th>
              <th style="text-align: left;">Item Description</th>
              <th style="width: 100px; text-align: right;">Unit Price</th>
              <th style="width: 80px; text-align: center;">Qty</th>
              <th style="width: 150px; text-align: right;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- TOTALS -->
        <div class="totals-section">
          <div>
            <table class="totals-table">
              <tr>
                <td style="color: #64748b;">Subtotal USD</td>
                <td style="text-align: right; font-family: monospace; font-weight: 700;">$${order.totalAmount.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="color: #64748b;">Delivery Charge</td>
                <td style="text-align: right; font-weight: 800; color: #10b981; text-transform: uppercase;">FREE SHIPPING</td>
              </tr>
              <tr>
                <td class="grand-total">Total Billed</td>
                <td class="grand-total" style="text-align: right; font-family: monospace;">৳${totalAmountInBDT.toLocaleString()} BDT</td>
              </tr>
            </table>
            
            <div style="text-align: right;">
              <div class="verified-seal">${order.status === 'accepted' ? 'Verified Receipt' : 'Manual Review Pending'}</div>
            </div>
          </div>
        </div>

        <!-- FOOTER -->
        <div class="footer-badge">
          Thank you for shopping with TrendSphere Hub! For any inquiry, contact rimonmajumder67@gmail.com.<br/>
          © ${new Date().getFullYear()} TrendSphere Product Hub. Generated securely on Rimond's Workspace.
        </div>
      </div>

      <script>
        // Auto trigger browser print overlay
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
        }
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
