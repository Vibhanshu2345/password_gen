import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import { prisma } from "../../lib/prisma";


export async function GET(request: Request) {
    try {

        const session = await getServerSession(authOptions);

        if (!session) {
            return Response.json(
                { message: "Session Error", success: false },
                { status: 401 }
            );
        }

        const userprofile = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isVerified: true,
                verifyCodeExpiry: true

            }
        });
        
     
        const userpasswords = await prisma.passwordmodel.findMany({
            where: { userId: session.user.id },
            select: {
                id: true,
                website: true,
                isupdatepassword: true,
                password: true,
                bcryptpass: true,
                argon2pass: true,
                cryptojspass: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: {
                createdAt: 'desc'
            }
        });    
    
        const userprofilewithpasswords = {
            ...userprofile,
            passwords: userpasswords,
            passwordCount: userpasswords.length
        };

        return Response.json(
            {
                message: "Profile retrieved successfully",
                data: userprofilewithpasswords,
                success: true,
            },
            { status: 200 }
        );

    } catch (error) {
        return Response.json(
            {
                message: "Failed to retrieve profile",
                error: (error as Error).message,
                success: false,
            },
            { status: 500 }
        );
    }
}