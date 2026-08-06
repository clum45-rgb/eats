import { signUp } from "@/app/actions/auth";

export default function SignupPage() {
    return (
        <main className="p-10">
            <h1 className="mb-4 text-3xl font-bold">
                Create Account
            </h1>

            <form action={signUp} className="flex flex-col gap-3">
                <input
                    name="email"
                    type="email"
                    placeholder="Email"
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
                    Sign Up
                </button>
            </form>
        </main>
    );
}