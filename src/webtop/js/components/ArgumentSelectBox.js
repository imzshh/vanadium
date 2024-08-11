/**
 * Created by Administrator on 2016/6/8 0008.
 */
import React, { Component } from 'react';
import { Radio, message } from 'antd';

const RadioGroup = Radio.Group;

class ArgumentSelectBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            checkedValue: 'CP',
        };
    }

    render() {
        let { checkedValue } = this.state;
        let { inline } = this.props;
        let radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        if (inline) {
            radioStyle = null;
        }

        return (
            <RadioGroup value={checkedValue} onChange={this.handleChange.bind(this)}>
                <Radio key="CP" value="CP" style={radioStyle}>
                    CP
                </Radio>
                <Radio key="CPK" value="CPK" style={radioStyle}>
                    CPK
                </Radio>
                <Radio key="PP" value="PP" style={radioStyle}>
                    PP
                </Radio>
                <Radio key="PPK" value="PPK" style={radioStyle}>
                    PPK
                </Radio>
            </RadioGroup>
        );
    }

    componentWillMount() {
        let { checkedValue } = this.state;
        if (this.props.onRadio) {
            this.props.onRadio(checkedValue);
        }
    }

    handleChange(e) {
        this.setState({
            checkedValue: e.target.value,
        });
        if (this.props.onRadio) {
            this.props.onRadio(e.target.value);
        }
    }
}

module.exports = ArgumentSelectBox;
