const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const formatTicket = (t) => {
    if (!t) return t;
    const creatorName = t.creator ? (t.creator.name || t.creator.email) : undefined;
    const assignedToName = t.assignedTo ? (t.assignedTo.name || t.assignedTo.email) : undefined;
    return {
        ...t,
        creatorName,
        assignedToName,
        assignedTo: assignedToName
    };
};

exports.createTicket = async (req, res) => {
    try {
        const { title, description, context, priority, marketId, attachmentUrl, assetType } = req.validated.body;
        const creatorId = req.user.userId || req.user.id;
        const createdByRole = req.user.roleName || 'Guest';
        const targetMarketId = marketId || req.user.marketId;

        const ticket = await prisma.ticket.create({
            data: {
                title,
                description,
                context,
                priority,
                marketId: targetMarketId,
                creatorId,
                createdByRole,
                attachmentUrl,
                assetType,
                status: 'OPEN'
            },
            include: {
                creator: {
                    select: { name: true, email: true }
                },
                assignedTo: {
                    select: { name: true, email: true }
                }
            }
        });

        return res.status(201).json({
            success: true,
            data: formatTicket(ticket),
            message: 'Ticket created successfully'
        });
    } catch (err) {
        console.error('createTicket error:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.getTickets = async (req, res) => {
    try {
        const { marketId, status, priority, context } = req.query;
        const where = {};

        if (marketId) where.marketId = marketId;
        if (status) where.status = status;
        if (priority) where.priority = priority;
        if (context) where.context = context;

        const tickets = await prisma.ticket.findMany({
            where,
            include: {
                creator: {
                    select: { name: true, email: true }
                },
                assignedTo: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json({
            success: true,
            data: tickets.map(formatTicket)
        });
    } catch (err) {
        console.error('getTickets error:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        const ticket = await prisma.ticket.findUnique({
            where: { id },
            include: {
                creator: {
                    select: { name: true, email: true }
                },
                assignedTo: {
                    select: { name: true, email: true }
                }
            }
        });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: formatTicket(ticket)
        });
    } catch (err) {
        console.error('getTicketById error:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.updateTicketStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }

        const ticket = await prisma.ticket.update({
            where: { id },
            data: { status },
            include: {
                creator: {
                    select: { name: true, email: true }
                },
                assignedTo: {
                    select: { name: true, email: true }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: formatTicket(ticket),
            message: 'Ticket status updated successfully'
        });
    } catch (err) {
        console.error('updateTicketStatus error:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.assignTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const { assignedToId } = req.validated.body;

        const ticket = await prisma.ticket.update({
            where: { id },
            data: { 
                assignedToId,
                status: 'ASSIGNED'
            },
            include: {
                creator: {
                    select: { name: true, email: true }
                },
                assignedTo: {
                    select: { name: true, email: true }
                }
            }
        });

        return res.status(200).json({
            success: true,
            data: formatTicket(ticket),
            message: 'Ticket assigned successfully'
        });
    } catch (err) {
        console.error('assignTicket error:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
