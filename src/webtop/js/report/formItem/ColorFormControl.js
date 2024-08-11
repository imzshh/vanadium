/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import * as typeUtility from '../../utilities/typeUtility';
import VColor from '../../utilities/VColor';

class ColorFormControl extends Component {
    render() {
        const { value = '#000000', disabled } = this.props;
        let colorValue = value;
        if (value && typeUtility.isArray(value)) {
            colorValue = VColor.parseColorArray(value);
        }
        return (
            <input
                className="ant-input"
                type="color"
                value={colorValue}
                style={{ width: '100%' }}
                disabled={disabled || false}
                onChange={this.handleColorChange.bind(this)}
            />
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleColorChange(e) {
        const { onChange } = this.props;
        const value = e.target.value;
        if (value) {
            onChange && onChange(value);
        }
    }
}

module.exports = ColorFormControl;
