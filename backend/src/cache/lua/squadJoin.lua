-- Atomic check, increment, and lock
local key_count = 'squad:'..ARGV[1]..':count'
local key_lock = 'cart:lock:'..ARGV[2]..':'..ARGV[1]
local max_cap = tonumber(ARGV[3])
local count = tonumber(redis.call('GET', key_count) or '0')

if count >= max_cap then
  return -1
end

redis.call('INCR', key_count)
redis.call('SET', key_lock, '1', 'EX', 600)
return 1