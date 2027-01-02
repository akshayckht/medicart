-- KEYS: 1 code
-- ARGV: 1 hash of the code the user typed, 2 max wrong tries
-- Returns 0 correct, -1 expired, -2 locked, otherwise the tries that are left

local savedHash = redis.call('HGET', KEYS[1], 'codeHash')
if not savedHash then
    return -1
end

local maxTries = tonumber(ARGV[2])
if tonumber(redis.call('HGET', KEYS[1], 'attempts')) >= maxTries then
    return -2
end

if savedHash == ARGV[1] then
    redis.call('DEL', KEYS[1])
    return 0
end

local left = maxTries - redis.call('HINCRBY', KEYS[1], 'attempts', 1)
if left <= 0 then
    return -2
end
return left