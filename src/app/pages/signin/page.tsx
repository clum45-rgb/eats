import { signIn } from "@/app/actions/auth";

export default function LoginPage() {
    return (
        <main className="p-10">
            <h1 className="mb-4 text-3xl font-bold">
                Sign In
            </h1>

            <form action={signIn} className="flex flex-col gsap-3">
                <input
                    name="email"
                    type="email"
                    placeholder="Emails"
                    className="rounded border p-2"
                />

                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    className="rounded border p-2"
                />

                <button
                    type="submit"
                    className="rounded bg-black p-2 text-white"
                >
                    Sign In
                </button>
            </form>
        </main>
    );
}