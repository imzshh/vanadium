/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import { Button, Icon } from 'antd';

import StatisticParamsModal from '../../components/StatisticParamsModal';

class StatisticParamsSelectFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
        };
    }

    render() {
        const { lang, value, disabled } = this.props;
        const { modalVisible } = this.state;
        let btnTitle = lang.statisticParams;
        return (
            <div className="v-display-inline">
                <StatisticParamsModal
                    visible={modalVisible}
                    onHide={this.handleHideStatisticParamsModal.bind(this)}
                    data={value || []}
                    onChange={this.handleSelectedStatisticParams.bind(this)}
                />
                <Button style={{ position: 'relative' }} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className={value && value.length ? 'v-report-icon-btn' : 'v-hide-div'} onClick={this.handleCancelPartId.bind(this)}>
                    <Icon type="close-circle-o" />
                </span>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        const { modalVisible } = this.state;
        return nextProps.value != value || nextProps.disabled != disabled || nextState.modalVisible != modalVisible;
    }

    handleHideStatisticParamsModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    handleSelectedStatisticParams(value) {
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
    component: StatisticParamsSelectFormControl,
    stateProps: ['lang', 'parts'],
    actionProps: ['listPartsRequest'],
});
