import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import * as partSummaryApi from '../apis/partSummaryApi.js';

function getPartName(groups, partId) {
    var partName = '';
    var parentGroup;
    function enumGroups(groups, parentGroup) {
        groups.forEach(group => {
            if (group.get('type') == 'part' && group.get('id') == partId) {
                partName = parentGroup.get('code') + '-' + group.get('code');
                return;
            }

            if (group.get('subGroups')) {
                enumGroups(group.get('subGroups'), group);
            }
        });
    }

    enumGroups(groups);
    return partName;
}

class PartSummaryControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            partSummary: null
        }
    }

    render() {
        let {lang, editMode, config, groups} = this.props;
        if (!config) {
            config = {};
        }
        const {partId} = config;
        const {partSummary} = this.state;

        if (!editMode && !partId) {
            return null;
        }

        return (
            <div className="v-part-summary-control">
                {
                    editMode && (
                        <div className="v-part-summary-control-title">
                            <a href="javascript:;" onClick={this.handleSelectPartClick.bind(this)}>
                                {partId ? (getPartName(groups, partId)) : lang.pleaseSelectPart}
                            </a>
                        </div>
                    )
                }
                {
                    !editMode && (
                        <div className="v-part-summary-control-title">
                            {getPartName(groups, partId)}
                        </div>
                    )
                }
                <div className={`v-part-summary-control-picture${partId ? '' : '-unset'}`}></div>
                <div className="v-part-summary-control-attributes">
                    <div className="v-part-summary-control-attribute">
                        合格率：{editMode ? "" : (partSummary ? (partSummary.percentageInSpec || 0) + '%' : lang.loading)}
                    </div>
                    <div className="v-part-summary-control-attribute">
                        报警数量：{editMode ? "" : (partSummary ? partSummary.alarmCount || 0 : lang.loading)}
                    </div>
                </div>
            </div>
        )
    }

    handleSelectPartClick() {
        this.props.onSelectPartClick();
    }

    componentDidMount() {
        const {editMode, config} = this.props;
        if (!editMode && config.partId) {
            this.loadPartSummaryData(config.partId);
        }
    }

    componentWillReceiveProps(nextProps) {
        var originalConfig = this.props.config;
        if (!nextProps.config) {
            return;
        }

        if (nextProps.config.partId != originalConfig.partId) {
            this.loadPartSummaryData(nextProps.config.partId);
        }
    }

    loadPartSummaryData(partId) {
        partSummaryApi.getPartSummary(partId).then(({response, body}) => {
            this.setState({
                partSummary: body.partSummary
            });
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartSummaryControl,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
    ]
});