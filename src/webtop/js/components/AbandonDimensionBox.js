/**
 * Created by benyue.liu on 2017/3/16.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Popover, message } from 'antd';

class AbandonDimensionBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            flag: 1,
        };
    }

    render() {
        const { value } = this.props;
        const { flag } = this.state;
        const spanClass = flag == 4 ? 'v-abandon-span v-table-click-span v-abandon-bg' : 'v-abandon-span v-table-click-span';
        const btnHtml = this.setAbandonDimensionBtn();
        return (
            <Popover placement="top" title="" content={btnHtml} trigger="click">
                <span className={spanClass}>{value}</span>
            </Popover>
        );
    }

    componentWillMount() {
        const { dimensionFlag } = this.props.itemData || {};
        this.setState({
            flag: dimensionFlag,
        });
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextState.flag != this.state.flag;
    }

    setAbandonDimensionBtn() {
        const { lang } = this.props;
        const { flag } = this.state;
        let title = lang.abandon;
        if (flag == 4) {
            title = lang.enabled;
        }
        return (
            <span
                className="v-abandon-btn"
                onClick={() => {
                    this.handleAbandonOrEnabledDimensionClick();
                }}
            >
                {title}
            </span>
        );
    }

    handleAbandonOrEnabledDimensionClick() {
        const { onClick, itemData } = this.props;
        const { flag } = this.state;
        const value = flag == 4 ? 1 : 4;
        this.setState(
            {
                flag: value,
            },
            () => {
                const options = itemData ? Object.assign({}, itemData, { dimensionFlag: value }) : { dimensionFlag: value };
                onClick && onClick(options);
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: AbandonDimensionBox,
    stateProps: ['lang'],
    actionProps: [],
});
