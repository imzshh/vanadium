/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import VForm from '../components/VForm';
import LoadingControl from 'LoadingControl';
import { Button, Menu, message, Modal } from 'antd';
const MenuItem = Menu.Item;
const confirm = Modal.confirm;

import * as departmentsApi from '../apis/departmentsApi';

class DepartmentForm extends Component {
    render() {
        let { lang, department, loading } = this.props;
        let items = [
            {
                id: 'code',
                label: lang.departmentCode,
            },
            {
                id: 'name',
                label: lang.departmentName,
            },
        ];

        let actions = [
            <Button type="primary" loading={loading} disabled={loading} htmlType="submit" key="save">
                {lang.save}
            </Button>,
        ];
        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };
        return <VForm items={items} actions={actions} data={department} layout={layout} onSubmitData={this.props.onSubmitData} />;
    }
}

class DepartmentManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            department: null,
            isDeleting: false,
            isDepartmentsLoading: false,
            isSubmitting: false,
        };
    }

    render() {
        const { lang, departments, appState } = this.props;
        const { departmentId } = this.props.params;
        const { department, isDeleting, isDepartmentsLoading, isSubmitting } = this.state;

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'department', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddDepartment.bind(this)}>
                        {lang.add}
                    </Button>
                    <Button loading={isDeleting} disabled={isDeleting} onClick={this.deleteDepartment.bind(this)}>
                        {lang.delete}
                    </Button>
                </div>
                {isDepartmentsLoading ? (
                    <div className="v-setting-left-nav">
                        <LoadingControl isLoading={isDepartmentsLoading} />
                    </div>
                ) : (
                    <div className="v-setting-left-nav">
                        {departments && departments.length ? (
                            <Menu selectedKeys={[departmentId]} onClick={this.handleSelectDepartment.bind(this)}>
                                {departments.map((item) => {
                                    return (
                                        <MenuItem key={item.id} id={item.id}>
                                            {item.name}
                                        </MenuItem>
                                    );
                                })}
                            </Menu>
                        ) : (
                            <div className="v-no-data-prompt">{lang.noData}</div>
                        )}
                    </div>
                )}
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <DepartmentForm
                            lang={lang}
                            department={department || {}}
                            loading={isSubmitting}
                            onSubmitData={this.handleSaveDepartmentForm.bind(this)}
                        />
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { departments } = this.props;
        if (!departments || !departments.length) {
            this.getDepartments();
        }
    }

    componentDidUpdate(nextProps) {
        const { departments } = this.props;
        const { departmentId } = this.props.params;
        if (departments != nextProps.departments) {
            this.setInitDepartment();
        }
        if (departmentId != nextProps.params.departmentId) {
            if (departmentId) {
                this.setInitDepartment();
            } else {
                this.setState({
                    department: null,
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setInitDepartment() {
        const { departments } = this.props;
        const { departmentId } = this.props.params;
        const department = departments && departmentId && departments.find((item) => departmentId == item.id);
        if (department) {
            this.setState({
                department: department,
            });
        }
    }

    handleAddDepartment() {
        this.setState({
            department: null,
        });
    }

    handleSelectDepartment(e) {
        const { departments } = this.props;
        const department = departments && departments.find((item) => e.key == item.id);
        if (department) {
            this.setState({
                department: department,
            });
        }
    }

    deleteDepartment() {
        const { lang } = this.props;
        const { departmentId } = this.props.params;
        if (!departmentId) {
            message.error(lang.selectDeleteDepartment);
            return;
        }
        if (this.state.isDeleting) {
            return;
        }
        confirm({
            title: lang.confirmDeleteDepartment,
            onOk: () => {
                this.setState(
                    {
                        isDeleting: true,
                    },
                    () => {
                        this.deleteDepartmentRequest(departmentId);
                    },
                );
            },
            onCancel() {},
        });
    }

    getDepartments() {
        const { departmentsListRequest } = this.props;
        this.setState(
            {
                isDepartmentsLoading: true,
            },
            () => {
                departmentsListRequest(() => {
                    this.setState({
                        isDepartmentsLoading: false,
                    });
                });
            },
        );
    }

    deleteDepartmentRequest(departmentId) {
        const { lang, setError } = this.props;
        departmentsApi
            .delDepartment(departmentId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        department: null,
                        isDeleting: false,
                    });
                    this.context.router.push(`/admin/departments`);
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getDepartments();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    setError(err);
                }
            });
    }

    handleSaveDepartmentForm(formData) {
        const { departmentId } = this.props.params;
        const { parentId } = this.state.department || {};
        const department = {
            code: formData.code,
            name: formData.name,
            parentId: parentId,
            children: [],
        };
        const options = {
            department: department,
        };
        if (departmentId) {
            options.departmentId = departmentId;
            if (this.state.isSubmitting) {
                return;
            }
            this.setState(
                {
                    isSubmitting: true,
                },
                () => {
                    this.editDepartmentRequest(options);
                },
            );
        } else {
            this.addDepartmentRequest(options);
        }
    }

    editDepartmentRequest(department) {
        const { lang, setError } = this.props;
        departmentsApi
            .editDepartment(department)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getDepartments();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    setError(err);
                }
            });
    }

    addDepartmentRequest(department) {
        const { lang, setError } = this.props;
        departmentsApi
            .addDepartment(department)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const departmentId = body.department && body.department.id;
                    this.context.router.push(`/admin/departments/${departmentId}`);
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getDepartments();
            })
            .catch((err) => {
                this.isMountedFlag && setError(err);
            });
    }
}

DepartmentManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: DepartmentManagementPage,
    stateProps: ['lang', 'appState', 'departments'],
    actionProps: ['setError', 'departmentsListRequest'],
});
