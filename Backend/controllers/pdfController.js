const pdfDocument = require('pdfkit');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const { addLeadToAnalytics } = require('../services/analyticsService');

// Draw the map with Static Map API
async function drawMap(doc, primaryColor, latitude, longitude) {
    const markerUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=19&size=400x400&markers=color:red%7C${latitude},${longitude}&key=${process.env.GOOGLE_API_KEY}`;

    let markerResponse;
    try {
        markerResponse = await axios.get(markerUrl, {
            responseType: 'arraybuffer',
        });
    } catch (e) {
        console.error(e);
        return;
    }

    const markerImagePath = path.join(__dirname, 'map_with_marker.png');
    fs.writeFileSync(markerImagePath, markerResponse.data);

    doc.image(markerImagePath, 10, 60, {
        fit: [doc.page.width / 2 - 20, 200],
        align: 'left',
        valign: 'top',
    });

    fs.unlinkSync(markerImagePath);
}

// Presentation of property information
function propertyInformation(
    doc,
    latitude,
    longitude,
    street,
    city,
    postcode,
    country,
    inclination,
    orientation,
) {
    const propertyInfoX = doc.page.width / 2 + 10;
    const propertyInfoY = 60;

    doc.fontSize(14).fillColor('black');
    doc.font('Helvetica-Bold').text(
        'Property Information:',
        propertyInfoX,
        propertyInfoY,
    );
    doc.fontSize(12).font('Helvetica').moveDown(0.5);
    doc.text(
        `Latitude: ${latitude.substring(0, 11)}`,
        propertyInfoX,
        propertyInfoY + 30,
    );
    doc.text(
        `Longitude: ${longitude.substring(0, 11)}`,
        propertyInfoX,
        propertyInfoY + 51.4,
    );
    doc.text(`Street: ${street}`, propertyInfoX, propertyInfoY + 72.8);
    doc.text(`City: ${city}`, propertyInfoX, propertyInfoY + 94.2);
    doc.text(`Postal ${postcode}`, propertyInfoX, propertyInfoY + 115.6);
    doc.text(`Country: ${country}`, propertyInfoX, propertyInfoY + 137);
    doc.text(
        `Roof Inclination: ${inclination}`,
        propertyInfoX,
        propertyInfoY + 158.4,
    );
    doc.text(
        `Roof Orientation: ${orientation}`,
        propertyInfoX,
        propertyInfoY + 179.8,
    );
}

// Break Even Analysis
async function createCostAnalysis(
    doc,
    primaryColor,
    accentColor,
    consumptionValue,
    amountPV,
    PVPowerValue,
) {
    const costkWh = 0.4;
    const costPV = 110;
    const degreePVUsage = 0.5;
    const energySupplyReward = 0.08;

    const consumptionCosts = consumptionValue * costkWh;
    const installationCosts = amountPV * costPV;
    const yearlyPVReward =
        degreePVUsage * consumptionValue * costkWh -
        Math.max(PVPowerValue - degreePVUsage * consumptionValue, 0) *
            energySupplyReward;
    const breakEvenYearDetailed =
        installationCosts / (consumptionCosts - yearlyPVReward);
    const breakEvenYearPresent = Math.round(breakEvenYearDetailed * 10) / 10;
    const breakEvenYear = Math.ceil(breakEvenYearDetailed);

    doc.font('Helvetica-Bold').text('Estimated Cost Savings', 10, 260);

    const tableStartX = 10;
    const tableStartY = 260;
    const rowHeight = 25;
    const columnWidth = doc.page.width / 2 - 20;

    doc.fontSize(12).font('Helvetica');

    const tableData = [
        {
            parameter: 'Annual Energy Consumption',
            value: `${consumptionValue} kWh`,
        },
        { parameter: 'Amount PV Segments', value: `${amountPV} PV Segments` },
        { parameter: 'Initial Costs for PV', value: `${installationCosts} €` },
        { parameter: 'Annual PV Power', value: `${PVPowerValue} kWh` },
        {
            parameter: 'Break-Even Year',
            value: `${breakEvenYearPresent} Years`,
        },
    ];

    tableData.forEach((row, index) => {
        const y = tableStartY + rowHeight * (index + 1);
        doc.rect(tableStartX, y, columnWidth, rowHeight).stroke();
        doc.rect(tableStartX + columnWidth, y, columnWidth, rowHeight).stroke();
        doc.text(row.parameter, tableStartX + 5, y + 7);
        doc.text(row.value, tableStartX + columnWidth + 5, y + 7);
    });

    const breakEvenY = tableStartY + rowHeight * (tableData.length + 1) + 20;

    doc.fontSize(14)
        .font('Helvetica-Bold')
        .text('Break-Even Analysis', 10, breakEvenY - 10, {
            align: 'left',
        });

    const width = 400;
    const height = 200;
    const chartCallback = (ChartJS) => {
        ChartJS.defaults.font.family = 'Helvetica';
        ChartJS.defaults.color = 'black';
    };

    const chartJSNodeCanvas = new ChartJSNodeCanvas({
        width,
        height,
        chartCallback,
    });

    const labels =
        breakEvenYear <= 2
            ? Array.from({ length: 5 }, (_, i) => `Year ${i}`)
            : Array.from(
                  { length: 5 },
                  (_, i) => `Year ${breakEvenYear - 2 + i}`,
              );

    const costsWithPVLine = labels.map((_, index) => {
        const year = breakEvenYear <= 2 ? index : breakEvenYear - 2 + index;
        return year === 0
            ? installationCosts
            : installationCosts + year * yearlyPVReward;
    });

    const consumptionCostsLine = labels.map((_, index) => {
        const year = breakEvenYear <= 2 ? index : breakEvenYear - 2 + index;
        return consumptionCosts * year;
    });

    const configuration = {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Costs with PV',
                    data: costsWithPVLine,
                    borderColor: accentColor,
                    borderWidth: 2,
                    pointBackgroundColor: accentColor,
                },
                {
                    label: 'Costs without PV',
                    data: consumptionCostsLine,
                    borderColor: primaryColor,
                    borderWidth: 2,
                    pointBackgroundColor: primaryColor,
                },
            ],
        },
        options: {
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        usePointStyle: false,
                        pointStyle: 'circle',
                        boxWidth: 4,
                        boxHeight: 4,
                    },
                },
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Years',
                    },
                },
                y: {
                    title: {
                        display: true,
                        text: 'Amount (€)',
                    },
                },
            },
        },
    };

    const chartBuffer = await chartJSNodeCanvas.renderToBuffer(configuration);
    const chartImagePath = path.join(__dirname, 'break_even_chart.png');
    fs.writeFileSync(chartImagePath, chartBuffer);

    doc.image(chartImagePath, 10, breakEvenY + 10, {
        fit: [doc.page.width - 20, doc.page.height - breakEvenY - 20],
        align: 'center',
        valign: 'top',
    });

    fs.unlinkSync(chartImagePath);
}

// Active Areas pills
function generateActiveAreas(doc, accentColor, consultant) {
    const pills = consultant.profile.activeArea
        .split(',')
        .map((area) => area.trim())
        .slice(0, 5);
    const pillPadding = 6;
    const pillRadius = 5;
    const minMargin = 5;
    const maxMargin = 20;
    const pagePadding = 20;

    let pillY = doc.y + 10;
    let totalTextWidth = pills.reduce(
        (acc, pill) => acc + doc.widthOfString(pill) + pillPadding * 2,
        0,
    );
    let availableSpace = doc.page.width - totalTextWidth - pagePadding * 2;
    let dynamicMargin =
        pills.length > 1 ? availableSpace / (pills.length - 1) : 0;

    dynamicMargin = Math.max(minMargin, Math.min(dynamicMargin, maxMargin));

    let totalRowWidth = totalTextWidth + dynamicMargin * (pills.length - 1);
    let pillX;

    while (totalRowWidth + pagePadding * 2 > doc.page.width && pills.length > 1) {
        pills.pop();
        totalTextWidth = pills.reduce(
            (acc, pill) => acc + doc.widthOfString(pill) + pillPadding * 2,
            0,
        );
        availableSpace = doc.page.width - totalTextWidth - pagePadding * 2;
        dynamicMargin =
            pills.length > 1 ? availableSpace / (pills.length - 1) : 0;

        dynamicMargin = Math.max(minMargin, Math.min(dynamicMargin, maxMargin));
        totalRowWidth = totalTextWidth + dynamicMargin * (pills.length - 1);
    }

    pillX = (doc.page.width - totalRowWidth) / 2;

    pills.forEach((pill) => {
        const textWidth = doc.widthOfString(pill) + pillPadding * 2;
        const textHeight = doc.currentLineHeight() + pillPadding;
        doc.roundedRect(pillX, pillY, textWidth, textHeight, pillRadius).fill(
            accentColor,
        );
        doc.fillColor('white').text(
            pill,
            pillX + pillPadding,
            pillY + pillPadding / 2,
            {
                width: textWidth - pillPadding * 2,
                align: 'center',
                height: textHeight,
            },
        );
        pillX += textWidth + dynamicMargin;
    });
}

// Present Profile Information
function addProfileInformation(
    doc,
    primaryColor,
    accentColor,
    gray,
    consultant,
) {
    doc.rect(0, 0, doc.page.width, 50).fill(primaryColor);
    doc.fillColor('white').fontSize(20).text('Your Energy Consultant', 0, 15, {
        align: 'center',
    });

    const circleDiameter = 150;
    const circleRadius = circleDiameter / 2;
    const circleX = doc.page.width / 2;
    const circleY = 135;

    doc.save();
    doc.circle(circleX, circleY, circleRadius).clip();
    doc.image(
        consultant.profile.picture,
        circleX - circleRadius,
        circleY - circleRadius,
        {
            fit: [circleDiameter, circleDiameter],
            align: 'center',
            valign: 'top',
        },
    );
    doc.restore();

    doc.fontSize(18)
        .font('Helvetica')
        .fillColor(primaryColor)
        .text(
            `${consultant.firstname} ${consultant.lastname}`,
            0,
            circleY + circleRadius + 10,
            {
                align: 'center',
            },
        );

    doc.fontSize(12).fillColor(gray).text('Energy Consultant', {
        align: 'center',
    });

    doc.moveDown(1);
    doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text('EMail:', {
        align: 'center',
    });
    doc.font('Helvetica').text(consultant.profile.email, {
        align: 'center',
    });

    doc.moveDown(1);

    doc.font('Helvetica-Bold').text('Phone:', {
        align: 'center',
    });
    doc.font('Helvetica').text(consultant.profile.phone, {
        align: 'center',
    });

    doc.moveDown(1.5);

    const pageMargin = 80;
    const availableWidth = doc.page.width - pageMargin * 2;

    doc.font('Helvetica-Bold').text('Specialization:', {
        align: 'center',
    });
    doc.fillColor('black')
        .font('Helvetica')
        .text(consultant.profile.specialization, pageMargin, doc.y, {
            align: 'center',
            width: availableWidth,
        });

    doc.moveDown(1.5);

    doc.font('Helvetica-Bold')
        .fillColor(primaryColor)
        .text('Active Areas:', 0, doc.y, {
            align: 'center',
        });

    generateActiveAreas(doc, accentColor, consultant);

    doc.moveDown(3);

    doc.fillColor('black')
        .font('Helvetica')
        .fontSize(10)
        .text(consultant.profile.motivation, pageMargin, doc.y, {
            align: 'center',
            width: availableWidth,
        });

    doc.moveDown();
    doc.font('Helvetica-Bold').text(
        'If you are interested in discovering your options, contact me for a personal consultation!',
        pageMargin,
        doc.y,
        {
            align: 'center',
            width: availableWidth,
        },
    );
}

// Generate PDF document instance
exports.generatePdf = async (req, res) => {
    const {
        latitude,
        longitude,
        street,
        city,
        postcode,
        country,
        PVPowerValue,
        consumptionValue,
        amountPV,
        inclination,
        orientation,
    } = req.query;

    const consultant = req.user;

    const primaryColor = '#1551be';
    const accentColor = '#60aa4d';
    const gray = '#888';

    const doc = new pdfDocument({
        size: 'A5',
        margin: 0,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; font-src 'self' https://fonts.gstatic.com; style-src 'self' https://fonts.googleapis.com;",
    );

    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, 50).fill(primaryColor);
    doc.fillColor('white')
        .fontSize(20)
        .text('Solar Energy for Your Property', 0, 15, {
            align: 'center',
        });

    await drawMap(doc, primaryColor, latitude, longitude);

    propertyInformation(
        doc,
        latitude,
        longitude,
        street,
        city,
        postcode,
        country,
        inclination,
        orientation,
    );

    await createCostAnalysis(
        doc,
        primaryColor,
        accentColor,
        consumptionValue,
        amountPV,
        PVPowerValue,
    );

    doc.addPage();

    addProfileInformation(doc, primaryColor, accentColor, gray, consultant);

    doc.end();

    addLeadToAnalytics(req.user._id);
};

// Check if profile is complete
exports.checkProfile = async (req, res) => {
    const consultant = req.user;
    if (
        !consultant.profile ||
        !consultant.profile.picture ||
        !consultant.profile.motivation ||
        !consultant.profile.specialization ||
        !consultant.profile.activeArea ||
        !consultant.profile.email ||
        !consultant.profile.phone
    ) {
        return res.json(false);
    }
    return res.json(true);
};
