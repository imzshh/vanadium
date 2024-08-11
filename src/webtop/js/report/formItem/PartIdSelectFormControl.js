/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import { Button, Icon } from 'antd';

import SelectPartModal from '../../components/SelectPartModal';

class PartIdSelectFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
        };
    }

    render() {
        const { lang, value, disabled } = this.props;
        const { modalVisible } = this.state;
        let btnTitle = this.parsePart() || lang.selectPart;
        return (
            <div className="v-display-inline">
                <SelectPartModal
                    title={lang.part}
                    visible={modalVisible}
                    current={value}
                    onHide={this.handleHideModal.bind(this)}
                    onSelected={this.handleSelectedPart.bind(this)}
                />
                <Button style={{ position: 'relative' }} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                {!disabled && (
                    <span className={value ? 'v-report-icon-btn' : 'v-hide-div'} onClick={this.handleCancelPartId.bind(this)}>
                        <Icon type="close-circle-o" />
                    </span>
                )}
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, parts, disabled } = this.props;
        const { modalVisible } = this.state;
        return nextProps.value != value || nextProps.disabled != disabled || nextProps.parts != parts || nextState.modalVisible != modalVisible;
    }

    componentDidMount() {
        const { listPartsRequest, parts } = this.props;
        this.isMountedFlag = true;
        if (!parts || !parts.count()) {
            listPartsRequest && listPartsRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    parsePart() {
        const { parts, value } = this.props;
        if (!value) {
            return null;
        }
        let partName = '';
        parts &&
            parts.forEach((part) => {
                if (value == part.get('id')) {
                    partName = part.get('code') || part.get('name');
                }
            });
        return partName;
    }

    handleHideModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    handleSelectedPart(value) {
        this.setState(
            {
                modalVisible: false,
            },
            () => {
                const { onChange } = this.props;
                onChange && onChange(value);
            },
        );
    }

    handleCancelPartId() {
        const { onChange } = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: PartIdSelectFormControl,
    stateProps: ['lang', 'parts'],
    actionProps: ['listPartsRequest'],
});
