/**
 * Created by benyue.liu on 2016/12/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Menu, Input, Button, message } from 'antd';

import LoadingControl from 'LoadingControl';

class MenuTreeEditBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: null,
        };
    }

    render() {
        const { lang, reports, disabled, reportId, title, loading } = this.props;
        const { searchValue } = this.state;
        let showList = [],
            reportObj = null;
        if (reports) {
            let list = [].concat(reports);
            list.forEach((item) => {
                if (reportId == item.id) {
                    reportObj = item;
                }
                if (searchValue) {
                    let name = item.name.toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if (name.indexOf(valueUp) != -1 || reportId == item.id) {
                        showList.push(item);
                    }
                } else {
                    showList.push(item);
                }
            });
        }

        let parentClassName = 'v-menu-box';
        if (title && typeof title === 'string') {
            parentClassName = 'v-menu-box v-menu-box-title';
        }
        return (
            <div className={parentClassName}>
                <div className="v-tree-edit-btn">
                    <div className="v-toolbar">
                        <Button onClick={this.handleNewAddItemChartClick.bind(this)} disabled={disabled}>
                            {lang.newAdd}
                        </Button>
                        <Button onClick={this.handleEditItemChartClick.bind(this)} disabled={disabled}>
                            {lang.edit}
                        </Button>
                        <Button onClick={this.handleDeleteCurrentItemClick.bind(this)} disabled={disabled}>
                            {lang.delete}
                        </Button>
                    </div>
                </div>
                <div className="v-item-search-input">
                    <Input
                        id="largeInput"
                        size="large"
                        placeholder={lang.query}
                        value={searchValue}
                        className="v-input-no-left-right-border"
                        onChange={this.handleSearchChanged.bind(this)}
                    />
                </div>
                {title && typeof title === 'string' ? <div className="v-tree-title">{title}</div> : ''}
                {loading ? (
                    <div className="v-tree-list">
                        <LoadingControl isLoading={loading} />
                    </div>
                ) : (
                    <div className="v-tree-list">
                        {showList && showList.length ? (
                            <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectReportId.bind(this)}>
                                {showList.map((item) => {
                                    return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
                                })}
                            </Menu>
                        ) : (
                            <div className="v-no-data-prompt">{lang.noData}</div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handleNewAddItemChartClick() {
        const { onAdd } = this.props;
        onAdd && onAdd();
    }

    handleEditItemChartClick() {
        const { onEdit } = this.props;
        onEdit && onEdit();
    }

    handleDeleteCurrentItemClick() {
        const { onDelete } = this.props;
        onDelete && onDelete();
    }

    handleSelectReportId(item) {
        const { onSelect } = this.props;
        onSelect && onSelect(item);
    }
}

export default reduxUtility.connectComponent({
    component: MenuTreeEditBox,
    stateProps: ['lang'],
    actionProps: [],
});
