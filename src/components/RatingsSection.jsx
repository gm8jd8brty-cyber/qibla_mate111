import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function RatingsSection({ mosqueId, user }) {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = async () => {
    setLoading(true);
    const page = await base44.entities.UserRatings.filter(
      { mosque_id: mosqueId },
      { sort: "-created_date", limit: 50 }
    );
    setRatings(page.items || []);
    setLoading(false);
  };

  useEffect(() => {
    if (mosqueId) load();
  }, [mosqueId]);

  const myRating = user ? ratings.find((item) => item.created_by_id === user.id) : null;

  useEffect(() => {
    if (myRating) {
      setStars(myRating.rating || 0);
      setComment(myRating.comment || "");
    }
  }, [myRating?.id]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (!stars) {
      setError("يرجى اختيار عدد النجوم");
      return;
    }
    setSaving(true);
    try {
      if (myRating) {
        await base44.entities.UserRatings.update(myRating.id, {
          rating: stars,
          comment: comment.trim(),
        });
      } else {
        await base44.entities.UserRatings.create({
          mosque_id: mosqueId,
          rating: stars,
          comment: comment.trim(),
        });
      }
      setSaved(true);
      await load();
    } catch (err) {
      setError("تعذر حفظ التقييم، يرجى المحاولة مرة أخرى");
    } finally {
      setSaving(false);
    }
  };

  const average = ratings.length
    ? (ratings.reduce((sum, item) => sum + (item.rating || 0), 0) / ratings.length).toFixed(1)
    : null;

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-foreground">تقييمات الزوار</h2>
        {average && (
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
            <span className="font-medium text-foreground">{average}</span>
            من {ratings.length} تقييم
          </span>
        )}
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="h-20 animate-pulse rounded-2xl bg-secondary/60" />
        ) : ratings.length === 0 ? (
          <p className="text-sm text-muted-foreground">لا توجد تقييمات لهذا المسجد بعد.</p>
        ) : (
          ratings.map((rating) => (
            <div key={rating.id} className="rounded-2xl bg-secondary/50 p-4">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={`h-4 w-4 ${
                      value <= rating.rating ? "fill-accent text-accent" : "text-muted-foreground/40"
                    }`}
                    aria-hidden="true"
                  />
                ))}
                <span className="ms-2 text-xs text-muted-foreground">
                  {new Date(rating.created_date).toLocaleDateString("en-GB")}
                </span>
              </div>
              {rating.comment && (
                <p className="mt-2 text-sm leading-relaxed text-foreground">{rating.comment}</p>
              )}
            </div>
          ))
        )}
      </div>

      {user ? (
        <form onSubmit={submit} className="mt-6 space-y-3 border-t border-border pt-5">
          <p className="text-sm font-medium text-foreground">
            {myRating ? "تعديل تقييمك" : "أضف تقييمك"}
          </p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStars(value)}
                aria-label={`${value} نجوم`}
                className="rounded-full p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-6 w-6 ${
                    value <= stars ? "fill-accent text-accent" : "text-muted-foreground/40"
                  }`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          <Textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="ملاحظة اختيارية عن المسجد..."
            rows={3}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          {saved && <p className="text-sm text-primary">شكرًا لك، تم حفظ تقييمك.</p>}
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            حفظ التقييم
          </Button>
        </form>
      ) : (
        <p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
          <Link to="/login" className="font-medium text-primary hover:underline">
            سجّل الدخول
          </Link>{" "}
          لتتمكن من تقييم المسجد وإضافة ملاحظاتك.
        </p>
      )}
    </section>
  );
}