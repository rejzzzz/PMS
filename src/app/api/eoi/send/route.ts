import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.subject || !body.body || !body.batches) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Subject, body, and batches are required",
                },
                { status: 400 }
            );
        }

        // Always send to test email during development
        const testEmail = "devrejwanul@gmail.com";

        console.log("Sending EOI email to TEST email:", testEmail);

        // Configure Nodemailer (using Gmail)
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        // Format email body with proper HTML
        const htmlBody = convertToProperHTML(body.body);

        // Actually send the email
        const info = await transporter.sendMail({
            from: `"Placement Cell Admin" <${process.env.EMAIL_USER}>`,
            to: testEmail, // Send to test email for now
            subject: body.subject,
            text: body.body, // Plain text version as fallback
            html: htmlBody, // HTML version for proper formatting
        });

        console.log("Message sent: %s", info.messageId);

        return NextResponse.json({
            success: true,
            message: `Email sent successfully to ${testEmail} (test mode)`,
            messageId: info.messageId,
        });
    } catch (error) {
        console.error("Error sending email:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to send email",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

// Function to convert markdown-like text to proper HTML
function convertToProperHTML(text) {
    // Process table section
    const tableRegexPattern =
        /\*\*Job description:\*\*\n\n\| Company Name \|.*?\|\n\| --- \|.*?\|\n([\s\S]*?)(?=\n\n\*\*Thanks|$)/;
    const tableMatch = text.match(tableRegexPattern);

    let beforeTable = "";
    let tableHtml = "";
    let afterTable = "";

    if (tableMatch) {
        // Split content into sections
        const tableStart = text.indexOf("**Job description:**");
        beforeTable = text.substring(0, tableStart);

        const tableSection = tableMatch[0];
        const tableEnd = tableStart + tableSection.length;

        afterTable = text.substring(tableEnd);

        // Process the table rows
        const tableLines = tableSection
            .split("\n")
            .filter(
                (line) =>
                    line.trim() &&
                    !line.includes("**Job description:**") &&
                    !line.includes("| --- |")
            );

        // Skip the header row with "Company Name"
        const dataRows = tableLines.slice(1);

        tableHtml = `
      <p><strong>Job description:</strong></p>
      <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; margin: 15px 0;">
        <tbody>
    `;

        for (const line of dataRows) {
            const cells = line.split("|").filter((cell) => cell.trim());
            if (cells.length >= 2) {
                tableHtml += `
          <tr>
            <th style="text-align: left; padding: 8px; background-color: #f2f2f2; border: 1px solid #ddd; font-weight: bold;">${cells[0].trim()}</th>
            <td style="text-align: left; padding: 8px; border: 1px solid #ddd;">${cells[1].trim()}</td>
          </tr>
        `;
            }
        }

        tableHtml += "</tbody></table>";
    } else {
        // If no table is found, all content is "before table"
        beforeTable = text;
    }

    // Format each section
    beforeTable = formatTextSection(beforeTable);
    afterTable = formatTextSection(afterTable);

    // Combine all sections
    const combinedHtml = beforeTable + tableHtml + afterTable;

    // Wrap everything in HTML structure with styling
    return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        p {
          margin: 10px 0;
        }
        strong {
          font-weight: bold;
        }
        table {
          border-collapse: collapse;
          width: 100%;
          margin: 15px 0;
        }
        table th, table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
          vertical-align: top;
        }
        table th {
          background-color: #f2f2f2;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      ${combinedHtml}
    </body>
  </html>
  `;
}

// Helper function to format text sections
function formatTextSection(text) {
    if (!text) return "";

    // Process text
    let html = text
        // Convert bold text
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        // Convert links
        .replace(
            /\[(.*?)\]\((.*?)\)/g,
            '<a href="$2" style="color: #3498db; text-decoration: underline;">$1</a>'
        )
        // Convert paragraphs with double line breaks
        .replace(/\n\n/g, "</p><p>")
        // Convert single line breaks within paragraphs
        .replace(/\n(?!\n)/g, "<br>");

    // Wrap in paragraph tags if not already
    if (!html.startsWith("<p>")) {
        html = "<p>" + html;
    }
    if (!html.endsWith("</p>")) {
        html = html + "</p>";
    }

    return html;
}
