-- KEYS: 1 cooldown, 2 hour counter, 3 day counter, 4 code
-- ARGV: 1 code hash, 2 code seconds, 3 cooldown seconds, 4 max per hour, 5 max per day
-- Returns 0 when the code was stored, otherwise the seconds to wait

local function secondsLeft(key)
    return math.max(1, redis.call('TTL', key))
end

local function sends(key)
    return tonumber(redis.call('GET', key) or '0')
end

-- Part 1: checks
if redis.call('EXISTS', KEYS[1]) == 1 then
    return secondsLeft(KEYS[1])
end
if sends(KEYS[3]) >= tonumber(ARGV[5]) then
    return secondsLeft(KEYS[3])
end
if sends(KEYS[2]) >= tonumber(ARGV[4]) then
    return secondsLeft(KEYS[2])
end

-- Part 2: count this send
redis.call('SET', KEYS[1], '1', 'EX', ARGV[3])
if redis.call('INCR', KEYS[2]) == 1 then
    redis.call('EXPIRE', KEYS[2], 3600)
end
if redis.call('INCR', KEYS[3]) == 1 then
    redis.call('EXPIRE', KEYS[3], 86400)
end

-- Part 3: replace the old code with the new one
redis.call('DEL', KEYS[4])
redis.call('HSET', KEYS[4], 'codeHash', ARGV[1], 'attempts', 0)
redis.call('EXPIRE', KEYS[4], ARGV[2])
return 0