import {useEffect, useRef} from 'react'
import {type TextInput, View} from 'react-native'
import {useLingui} from '@lingui/react/macro'

import {HITSLOP_10} from '#/lib/constants'
import {mergeRefs} from '#/lib/merge-refs'
import {listenFocusSearch} from '#/state/events'
import {atoms as a, useTheme, web} from '#/alf'
import {Button, ButtonIcon} from '#/components/Button'
import * as TextField from '#/components/forms/TextField'
import {MagnifyingGlass_Stroke2_Corner0_Rounded as MagnifyingGlassIcon} from '#/components/icons/MagnifyingGlass'
import {TimesLarge_Stroke2_Corner0_Rounded as X} from '#/components/icons/Times'
import {IS_NATIVE} from '#/env'

type Props = Omit<TextField.InputProps, 'label'> & {
  label?: TextField.InputProps['label']
  /**
   * Called when the user presses the (X) button
   */
  onClearText?: () => void
  hotkey?: boolean
  ref?: React.Ref<TextInput>
  /**
   * Optional element rendered as a trailing accessory inside the input bar, to
   * the right of the text. Sits alongside the clear (X) button when both are
   * visible. Used by the Search screen for the advanced-search trigger.
   */
  accessory?: React.ReactNode
}

export function SearchInput({
  value,
  label,
  onClearText,
  hotkey,
  ref,
  accessory,
  ...rest
}: Props) {
  const t = useTheme()
  const {t: l} = useLingui()
  const showClear = value && value.length > 0
  const internalRef = useRef<TextInput>(null)

  useEffect(() => {
    if (!hotkey) return
    return listenFocusSearch(() => {
      internalRef.current?.focus()
    })
  }, [hotkey])

  return (
    <View style={[a.w_full, a.relative]}>
      <TextField.Root>
        <TextField.Icon icon={MagnifyingGlassIcon} />
        <TextField.Input
          inputRef={mergeRefs([internalRef, ref])}
          label={label || l`Search`}
          value={value}
          placeholder={l`Search`}
          returnKeyType="search"
          keyboardAppearance={t.scheme}
          selectTextOnFocus={IS_NATIVE}
          autoFocus={false}
          accessibilityRole="search"
          autoCorrect={false}
          autoComplete="off"
          autoCapitalize="none"
          {...rest}
        />

        <View
          style={[a.z_20, a.flex_row, a.align_center, a.gap_xs]}
          /*
           * These controls live inside TextField.Root, whose web onClick
           * focuses the input. Stop clicks here from bubbling up so pressing the
           * clear button or accessory doesn't also refocus the input (which
           * would reopen the autocomplete dropdown).
           */
          {...web({
            onClick: (e: React.MouseEvent) => e.stopPropagation(),
          })}>
          {showClear && (
            <Button
              testID="searchTextInputClearBtn"
              onPress={onClearText}
              label={l`Clear search query`}
              hitSlop={HITSLOP_10}
              size="tiny"
              shape="round"
              variant="ghost"
              color="secondary">
              <ButtonIcon icon={X} size="xs" />
            </Button>
          )}
          {accessory}
        </View>
      </TextField.Root>
    </View>
  )
}
